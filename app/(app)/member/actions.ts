"use server";

import { revalidatePath } from "next/cache";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { initiatePaymentSchema } from "@/lib/validation";
import { getPaymentProvider } from "@/lib/payments";
import type { ActionResult } from "@/lib/types";

export async function bookSessionAction(sessionId: string): Promise<ActionResult> {
  await requireRole(["member"]);
  const supabase = await createClient();
  const { error } = await supabase.rpc("book_session", { p_session_id: sessionId });
  if (error) return { ok: false, error: friendlyBookingError(error.message) };
  revalidatePath("/member");
  return { ok: true, data: undefined };
}

export async function cancelBookingAction(bookingId: string): Promise<ActionResult> {
  await requireRole(["member"]);
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { p_booking_id: bookingId });
  if (error) return { ok: false, error: friendlyBookingError(error.message) };
  revalidatePath("/member");
  return { ok: true, data: undefined };
}

export async function joinWaitlistAction(sessionId: string): Promise<ActionResult> {
  await requireRole(["member"]);
  const supabase = await createClient();
  const { error } = await supabase.rpc("join_waitlist", { p_session_id: sessionId });
  if (error) return { ok: false, error: friendlyBookingError(error.message) };
  revalidatePath("/member");
  return { ok: true, data: undefined };
}

export async function initiateDemoPaymentAction(
  _prev: ActionResult<{ paymentId: string }> | undefined,
  formData: FormData,
): Promise<ActionResult<{ paymentId: string }>> {
  const user = await requireRole(["member"]);
  const parsed = initiatePaymentSchema.safeParse({
    planId: formData.get("planId"),
    phone: String(formData.get("phone") ?? "").replace(/\s+/g, ""),
  });
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? "Invalid payment details.";
    return { ok: false, error: first };
  }

  const supabase = await createClient();
  const { data: plan, error: planError } = await supabase
    .from("membership_plans")
    .select("id, gym_id, name, price_kes, is_active, gyms!inner(status)")
    .eq("id", parsed.data.planId)
    .eq("is_active", true)
    .maybeSingle();

  if (planError || !plan) return { ok: false, error: "Plan not found or inactive." };

  // Server validates membership in gym and plan ownership/price.
  const gymStatus = Array.isArray(plan.gyms) ? (plan.gyms[0] as { status?: string } | undefined)?.status : (plan.gyms as { status?: string } | null)?.status;
  if (gymStatus !== "active") return { ok: false, error: "This gym is not accepting payments right now." };

  // Ensure the member belongs to the gym (or auto-link as member on first purchase).
  const { data: existingMembership } = await supabase
    .from("gym_memberships")
    .select("id")
    .eq("gym_id", plan.gym_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existingMembership) {
    const { error: joinError } = await supabase.from("gym_memberships").insert({
      gym_id: plan.gym_id,
      user_id: user.id,
      role: "member",
      status: "active",
    });
    if (joinError) return { ok: false, error: "Could not link your account to this gym." };
  }

  // Create pending payment with server-side amount. Use service-role client for
  // controlled insert path; amount/status come from server only.
  const admin = await createAdminClient();
  const provider = getPaymentProvider();
  const reference = provider.name === "demo"
    ? `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`
    : `MPESA-${Date.now().toString(36).toUpperCase()}`;
  const { data: payment, error: payError } = await admin
    .from("payments")
    .insert({
      gym_id: plan.gym_id,
      member_id: user.id,
      plan_id: plan.id,
      provider: provider.name,
      amount_kes: plan.price_kes,
      currency: "KES",
      phone: parsed.data.phone,
      status: "pending",
      provider_reference: reference,
      is_demo: provider.isDemo,
    })
    .select("id")
    .single();

  if (payError || !payment) return { ok: false, error: "Could not start the payment." };

  try {
    const initiated = await provider.initiate({
      paymentId: payment.id,
      amountKes: plan.price_kes,
      phone: parsed.data.phone,
      reference,
      description: `GYMFLOW ${plan.name}`,
    });
    const verified = await provider.verify(initiated.providerReference);
    const { error: finalizeError } = await admin.rpc("finalize_payment", {
      p_payment_id: payment.id,
      p_status: verified.status,
      p_provider_reference: verified.providerReference,
      p_receipt: verified.receipt ?? null,
      p_failure_reason: verified.failureReason ?? null,
    });
    if (finalizeError) return { ok: false, error: "Payment was created but could not be verified. No membership was activated." };
  } catch {
    return { ok: false, error: provider.isDemo ? "DEMO payment could not be completed. No membership was activated." : "Payment provider is not configured. No membership was activated." };
  }

  revalidatePath("/member");
  return { ok: true, data: { paymentId: payment.id } };
}

function friendlyBookingError(message: string): string {
  const map: Record<string, string> = {
    AUTH_REQUIRED: "Please sign in again.",
    SESSION_NOT_FOUND: "Session not found.",
    SESSION_NOT_BOOKABLE: "This session is not available for booking.",
    SESSION_STARTED: "This session has already started.",
    NOT_GYM_MEMBER: "You must be a member of this gym before booking.",
    MEMBERSHIP_INACTIVE: "An active paid membership is required to book this session.",
    ALREADY_BOOKED: "You already have a booking for this session.",
    BOOKING_OVERLAP: "This session overlaps with another booking.",
    SESSION_FULL: "This session is full. You can join the waiting list.",
    SESSION_NOT_FULL: "A spot is available — book directly instead.",
    ALREADY_WAITLISTED: "You are already on the waiting list.",
    BOOKING_NOT_FOUND: "Booking not found.",
    FORBIDDEN: "You are not allowed to do that.",
    BOOKING_NOT_CANCELLABLE: "This booking can no longer be cancelled.",
  };
  for (const [code, friendly] of Object.entries(map)) {
    if (message.includes(code)) return friendly;
  }
  return "The booking action could not be completed.";
}
