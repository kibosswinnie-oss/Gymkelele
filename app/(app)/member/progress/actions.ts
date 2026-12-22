"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

const schema = z.object({
  weightKg: z.coerce.number().min(20).max(400).optional(),
  bodyFatPct: z.coerce.number().min(1).max(70).optional(),
  restingHr: z.coerce.number().int().min(30).max(200).optional(),
  notes: z.string().trim().max(1000).optional().default(""),
});

export async function recordProgressAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireRole(["member"]);
  const parseNum = (key: string) => {
    const v = String(formData.get(key) ?? "").trim();
    return v === "" ? undefined : v;
  };
  const parsed = schema.safeParse({
    weightKg: parseNum("weightKg"),
    bodyFatPct: parseNum("bodyFatPct"),
    restingHr: parseNum("restingHr"),
    notes: formData.get("notes"),
  });
  if (!parsed.success) return { ok: false, error: "Check the values and try again." };
  if (parsed.data.weightKg == null && parsed.data.bodyFatPct == null && parsed.data.restingHr == null && !parsed.data.notes) {
    return { ok: false, error: "Enter at least one measurement or a note." };
  }

  const supabase = await createClient();

  // Memberships the user belongs to — required for RLS gym scoping.
  const { data: memberships } = await supabase
    .from("gym_memberships")
    .select("gym_id")
    .eq("user_id", user.id)
    .eq("status", "active")
    .limit(1)
    .maybeSingle();

  if (!memberships?.gym_id) return { ok: false, error: "Join a gym membership first, then record progress." };

  const { error } = await supabase.from("fitness_progress").insert({
    gym_id: memberships.gym_id,
    member_id: user.id,
    weight_kg: parsed.data.weightKg ?? null,
    body_fat_pct: parsed.data.bodyFatPct ?? null,
    resting_hr: parsed.data.restingHr ?? null,
    notes: parsed.data.notes || null,
  });

  if (error) return { ok: false, error: "Could not save this entry. A gym membership is required." };
  revalidatePath("/member");
  return { ok: true, data: undefined };
}
