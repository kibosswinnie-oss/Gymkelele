import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { GymMembership, Profile, UserRole } from "@/lib/types";
import { roleHome } from "@/lib/types";

export type CurrentUser = {
  id: string;
  email: string;
  profile: Profile;
  memberships: GymMembership[];
};

/**
 * Reads the signed-in user from the Supabase session cookie and loads the
 * profile + gym memberships. Returns null when unauthenticated.
 * Cached per request so layouts and pages share one lookup.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) return null;

  const [{ data: profile }, { data: memberships }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, email, full_name, phone, role")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("gym_memberships")
      .select("gym_id, role, status, gym:gyms(id, name, slug, status)")
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);

  const safeProfile: Profile = profile ?? {
    id: user.id,
    email: user.email ?? "",
    full_name:
      (user.user_metadata?.full_name as string | undefined) ??
      user.email?.split("@")[0] ??
      "Member",
    phone: (user.user_metadata?.phone as string | undefined) ?? null,
    role: "member",
  };

  // Normalise the joined gym relation (Supabase may return array or object).
  const normalisedMemberships: GymMembership[] = (memberships ?? []).map((m) => {
    const rawGym = (m as { gym?: unknown }).gym;
    const gym = Array.isArray(rawGym) ? rawGym[0] ?? null : (rawGym as GymMembership["gym"]) ?? null;
    return {
      gym_id: m.gym_id as string,
      role: m.role as GymMembership["role"],
      status: m.status as string,
      gym,
    };
  });

  return {
    id: user.id,
    email: user.email ?? safeProfile.email,
    profile: safeProfile,
    memberships: normalisedMemberships,
  };
});

export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(allowed: UserRole[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!allowed.includes(user.profile.role)) {
    redirect(roleHome(user.profile.role));
  }
  return user;
}

export function homeForUser(user: CurrentUser): string {
  return roleHome(user.profile.role);
}

export function formatSupabaseError(message: string): string {
  // Never leak internal details; map common cases to safe copy.
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "Please confirm your email address before signing in.";
  if (m.includes("already registered") || m.includes("already exists")) {
    return "An account with this email already exists. Try signing in.";
  }
  if (m.includes("rate limit")) return "Too many attempts. Please wait a moment and try again.";
  return "Something went wrong. Please try again.";
}
