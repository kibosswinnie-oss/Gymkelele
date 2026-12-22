/**
 * Environment access helpers.
 *
 * Nothing here throws at module load, so `next build` and static marketing pages
 * keep working before Supabase credentials are configured. Server-only values
 * are never prefixed with NEXT_PUBLIC_ and must only be read in server code.
 */

function read(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

export function hasSupabasePublicEnv(): boolean {
  return Boolean(
    read("NEXT_PUBLIC_SUPABASE_URL") && read("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
  );
}

export function supabasePublicEnv() {
  const url = read("NEXT_PUBLIC_SUPABASE_URL");
  const anonKey = read("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  if (!url || !anonKey) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see .env.example).",
    );
  }

  return { url, anonKey };
}

/** Server-only. Never import this from a Client Component. */
export function supabaseAdminEnv() {
  const { url } = supabasePublicEnv();
  const serviceRoleKey = read("SUPABASE_SERVICE_ROLE_KEY");

  if (!serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is missing. It is required for server-side payment verification and admin user provisioning.",
    );
  }

  return { url, serviceRoleKey };
}

export type PaymentProviderName = "demo" | "mpesa";

export function paymentProvider(): PaymentProviderName {
  return read("PAYMENTS_PROVIDER") === "mpesa" ? "mpesa" : "demo";
}
