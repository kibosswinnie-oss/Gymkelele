"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import { createPlanSchema, createSessionSchema } from "@/lib/validation";
import type { ActionResult } from "@/lib/types";

async function primaryGymId(): Promise<string> {
  const user = await requireRole(["gym_admin"]);
  const membership = user.memberships.find((m) => m.role === "gym_admin");
  if (!membership) throw new Error("No gym admin membership found.");
  return membership.gym_id;
}

export async function createPlanAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const gymId = await primaryGymId().catch(() => null);
  if (!gymId) return { ok: false, error: "No gym admin membership found." };

  const benefitsRaw = String(formData.get("benefits") ?? "");
  const benefits = benefitsRaw.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 12);

  const parsed = createPlanSchema.safeParse({
    gymId,
    name: formData.get("name"),
    description: formData.get("description"),
    priceKes: formData.get("priceKes"),
    durationDays: formData.get("durationDays"),
    benefits: benefits.join("\n"),
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) return { ok: false, error: "Complete the plan fields correctly." };

  const supabase = await createClient();
  const { error } = await supabase.from("membership_plans").insert({
    gym_id: parsed.data.gymId,
    name: parsed.data.name,
    description: parsed.data.description || null,
    price_kes: parsed.data.priceKes,
    duration_days: parsed.data.durationDays,
    benefits,
    is_active: parsed.data.isActive,
  });
  if (error) return { ok: false, error: "Could not create the plan. Name may already exist for this gym." };
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}

export async function createSessionAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const gymId = await primaryGymId().catch(() => null);
  if (!gymId) return { ok: false, error: "No gym admin membership found." };

  const parsed = createSessionSchema.safeParse({
    gymId,
    name: formData.get("name"),
    category: formData.get("category"),
    description: formData.get("description"),
    startsAt: formData.get("startsAt"),
    endsAt: formData.get("endsAt"),
    capacity: formData.get("capacity"),
    trainerId: formData.get("trainerId") ?? "",
    branchId: formData.get("branchId") ?? "",
    difficulty: formData.get("difficulty") ?? "all_levels",
    room: formData.get("room") ?? "",
  });
  if (!parsed.success) return { ok: false, error: "Complete the session fields correctly." };

  const starts = new Date(parsed.data.startsAt);
  const ends = new Date(parsed.data.endsAt);
  if (Number.isNaN(starts.getTime()) || Number.isNaN(ends.getTime()) || ends <= starts) {
    return { ok: false, error: "End time must be after start time." };
  }

  const supabase = await createClient();

  // Server-side trainer validation: same gym + active.
  if (parsed.data.trainerId) {
    const { data: trainer } = await supabase
      .from("trainers")
      .select("id,is_active")
      .eq("id", parsed.data.trainerId)
      .eq("gym_id", gymId)
      .maybeSingle();
    if (!trainer) return { ok: false, error: "Trainer does not belong to your gym." };
    if (!trainer.is_active) return { ok: false, error: "Trainer is inactive." };
  }

  const { error } = await supabase.from("workout_sessions").insert({
    gym_id: gymId,
    branch_id: parsed.data.branchId || null,
    trainer_id: parsed.data.trainerId || null,
    name: parsed.data.name,
    category: parsed.data.category,
    description: parsed.data.description || null,
    starts_at: starts.toISOString(),
    ends_at: ends.toISOString(),
    capacity: parsed.data.capacity,
    difficulty: parsed.data.difficulty,
    room: parsed.data.room || null,
  });

  if (error) {
    if (error.message.includes("TRAINER_SCHEDULE_CONFLICT")) {
      return { ok: false, error: "Trainer already has an overlapping session at that time." };
    }
    return { ok: false, error: "Could not create the session. Check trainer, times and capacity." };
  }
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}

export async function cancelSessionAction(sessionId: string): Promise<ActionResult> {
  const gymId = await primaryGymId().catch(() => null);
  if (!gymId) return { ok: false, error: "No gym admin membership found." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("workout_sessions")
    .update({ status: "cancelled" })
    .eq("id", sessionId)
    .eq("gym_id", gymId);
  if (error) return { ok: false, error: "Could not cancel the session." };
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}
