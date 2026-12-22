"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(20).optional().default(""),
});

export async function updateProfileAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireRole(["member"]);
  const parsed = schema.safeParse({ fullName: formData.get("fullName"), phone: formData.get("phone") });
  if (!parsed.success) return { ok: false, error: "Enter a valid name and phone." };
  const phone = parsed.data.phone ? parsed.data.phone.replace(/\s+/g, "") : null;
  if (phone && !/^254[17]\d{8}$/.test(phone)) return { ok: false, error: "Phone must be in Kenyan format 2547XXXXXXXX." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: parsed.data.fullName, phone })
    .eq("id", user.id);
  if (error) return { ok: false, error: "Could not update your profile." };
  revalidatePath("/member");
  return { ok: true, data: undefined };
}
