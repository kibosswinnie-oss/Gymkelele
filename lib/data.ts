import "server-only";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export async function getSupabase() {
  if (!hasSupabasePublicEnv()) return null;
  try {
    return await createClient();
  } catch {
    return null;
  }
}

export function safeErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    const msg = String((error as { message: unknown }).message).toLowerCase();
    if (msg.includes("failed to fetch") || msg.includes("fetch")) {
      return "Could not connect to the database. Check Supabase configuration.";
    }
  }
  return "Could not load data. Check database configuration and migrations.";
}
