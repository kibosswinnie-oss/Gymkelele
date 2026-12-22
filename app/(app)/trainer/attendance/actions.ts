"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

export async function checkInAction(sessionId: string, memberId: string): Promise<ActionResult> {
  await requireRole(["trainer"]);
  const supabase = await createClient();
  const { error } = await supabase.rpc("check_in_member", {
    p_session_id: sessionId,
    p_member_id: memberId,
    p_method: "manual",
  });
  if (error) {
    const msg = error.message;
    if (msg.includes("ALREADY_CHECKED_IN")) return { ok: false, error: "Member already checked in." };
    if (msg.includes("NO_ACTIVE_BOOKING")) return { ok: false, error: "No active booking for this member." };
    if (msg.includes("CHECKIN_TOO_EARLY")) return { ok: false, error: "Check-in opens 60 minutes before the session." };
    if (msg.includes("FORBIDDEN")) return { ok: false, error: "You are not authorised for this session." };
    return { ok: false, error: "Check-in could not be recorded." };
  }
  revalidatePath("/trainer");
  return { ok: true, data: undefined };
}
