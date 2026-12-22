"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  specialization: z.string().trim().max(160).optional().default(""),
  email: z.string().trim().email().optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().default(""),
  bio: z.string().trim().max(2000).optional().default(""),
});

export async function createTrainerAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireRole(["gym_admin"]);
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id;
  if (!gymId) return { ok: false, error: "No gym admin membership found." };

  const parsed = schema.safeParse({
    fullName: formData.get("fullName"),
    specialization: formData.get("specialization"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    bio: formData.get("bio"),
  });
  if (!parsed.success) return { ok: false, error: "Complete the trainer details correctly." };

  const supabase = await createClient();
  const { error } = await supabase.from("trainers").insert({
    gym_id: gymId,
    full_name: parsed.data.fullName,
    specialization: parsed.data.specialization || null,
    email: parsed.data.email || null,
    phone: parsed.data.phone || null,
    bio: parsed.data.bio || null,
    is_active: true,
  });
  if (error) return { ok: false, error: "Could not add trainer. A trainer with this email may already exist." };
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}
