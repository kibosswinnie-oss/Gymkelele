"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(2000).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  city: z.string().trim().max(120).optional().default(""),
  county: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().email().optional().or(z.literal("")),
});

export async function updateGymProfileAction(
  _prev: ActionResult | undefined,
  formData: FormData,
): Promise<ActionResult> {
  const user = await requireRole(["gym_admin"]);
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id;
  if (!gymId) return { ok: false, error: "No gym admin membership found." };

  const parsed = schema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    address: formData.get("address"),
    city: formData.get("city"),
    county: formData.get("county"),
    phone: formData.get("phone"),
    email: formData.get("email"),
  });
  if (!parsed.success) return { ok: false, error: "Check the gym details and try again." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("gyms")
    .update({
      name: parsed.data.name,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null,
      county: parsed.data.county || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
    })
    .eq("id", gymId);
  if (error) return { ok: false, error: "Could not update the gym profile." };
  revalidatePath("/admin");
  return { ok: true, data: undefined };
}
