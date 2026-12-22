import type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing ${name}. Daraja credentials are not configured.`);
  return v;
}

/**
 * Safaricom Daraja STK Push adapter (prepared, not active).
 *
 * To go live:
 * 1) Set PAYMENTS_PROVIDER=mpesa and MPESA_CONSUMER_KEY/SECRET, SHORTCODE, PASSKEY.
 * 2) Implement OAuth token fetch + STK Push initiation here.
 * 3) Implement callback route that validates shape, compares amount to the
 *    stored payment, queries STK status, then calls finalize_payment().
 * 4) Never trust a client-reported success.
 */
export const mpesaProvider: PaymentProvider = {
  name: "mpesa",
  isDemo: false,
  async initiate(_intent: PaymentIntent) {
    void _intent;
    requireEnv("MPESA_CONSUMER_KEY");
    requireEnv("MPESA_CONSUMER_SECRET");
    requireEnv("MPESA_SHORTCODE");
    requireEnv("MPESA_PASSKEY");
    throw new Error("Daraja STK Push initiation is not implemented yet. Use PAYMENTS_PROVIDER=demo in development.");
  },
  async verify(_providerReference: string): Promise<PaymentResult> {
    void _providerReference;
    throw new Error("Daraja verification is not implemented yet.");
  },
};
