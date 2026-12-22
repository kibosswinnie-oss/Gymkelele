import { createBrowserClient } from "@supabase/ssr";
import { supabasePublicEnv } from "@/lib/env";

/**
 * Browser Supabase client (anon key only). Use in Client Components.
 * Never add the service-role key here — it must stay server-side.
 */
export function createClient() {
  const { url, anonKey } = supabasePublicEnv();
  return createBrowserClient(url, anonKey);
}
