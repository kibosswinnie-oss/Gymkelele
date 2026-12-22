import { env } from "../config/env";
import { AppError } from "../utils/app-error";
import type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new AppError(
      503,
      "PROVIDER_NOT_CONFIGURED",
      `M-Pesa is not configured (${name} is missing).`,
    );
  }
  return value;
}

/**
 * Safaricom Daraja adapter, prepared but not active.
 *
 * To go live:
 * 1) Set PAYMENTS_PROVIDER=mpesa plus the MPESA_* values in .env.
 * 2) Fetch the OAuth token, then send the STK Push request in initiate().
 * 3) Fill in verify() with an STK status query.
 * 4) Keep the callback route: it must re-check the amount against the stored
 *    payment and never trust a client-reported success.
 */
export const mpesaProvider: PaymentProvider = {
  name: "mpesa",
  isDemo: false,

  async initiate(intent: PaymentIntent) {
    void intent;
    requireEnv("MPESA_CONSUMER_KEY");
    requireEnv("MPESA_CONSUMER_SECRET");
    requireEnv("MPESA_SHORTCODE");
    requireEnv("MPESA_PASSKEY");
    if (!env.MPESA_CALLBACK_URL) requireEnv("MPESA_CALLBACK_URL");

    throw new AppError(
      501,
      "NOT_IMPLEMENTED",
      "Daraja STK Push is not implemented yet. Use PAYMENTS_PROVIDER=demo in development.",
    );
  },

  async verify(providerReference: string): Promise<PaymentResult> {
    void providerReference;
    throw new AppError(501, "NOT_IMPLEMENTED", "Daraja verification is not implemented yet.");
  },
};
