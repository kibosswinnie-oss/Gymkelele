import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabasePublicEnv } from "@/lib/env";

/**
 * Server Supabase client bound to the request cookie store.
 * RLS applies: this client acts as the signed-in user.
 */
export async function createClient() {
  const cookieStore = await cookies();
  const { url, anonKey } = supabasePublicEnv();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component render: cookies are read-only here.
          // middleware.ts refreshes the session instead.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses RLS — only use for payment verification,
 * webhook handling and privileged admin operations, always after explicit
 * server-side authorization checks.
 */
export async function createAdminClient() {
  const { createClient: createSupabaseClient } = await import(
    "@supabase/supabase-js"
  );
  const { supabaseAdminEnv } = await import("@/lib/env");
  const { url, serviceRoleKey } = supabaseAdminEnv();

  return createSupabaseClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
