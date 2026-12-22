"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import type { GymStatus } from "@/lib/types";

export async function setGymStatusAction(gymId: string, status: GymStatus): Promise<ActionResult> {
  const actor = await requireRole(["super_admin"]);
  const allowed: GymStatus[] = ["active", "suspended", "pending_approval", "rejected", "deactivated", "pending"];
  if (!allowed.includes(status)) return { ok: false, error: "Invalid gym status." };
  const admin = await createAdminClient();
  const { error } = await admin.from("gyms").update({ status }).eq("id", gymId);
  if (error) return { ok: false, error: "Could not update gym status." };
  await admin.from("audit_logs").insert({
    actor_id: actor.id,
    action: `gym.${status}`,
    entity: "gyms",
    entity_id: gymId,
    metadata: { status },
  });
  revalidatePath("/super-admin");
  return { ok: true, data: undefined };
}
