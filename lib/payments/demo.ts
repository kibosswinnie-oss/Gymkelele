import type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";

function latencyMs(): number {
  const raw = process.env.DEMO_PAYMENT_LATENCY_MS;
  const n = raw ? Number(raw) : 1200;
  return Number.isFinite(n) && n > 0 && n < 10000 ? n : 1200;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Development simulator. It never calls Safaricom, never fabricates a
 * server-to-server callback, and its results must always be labelled DEMO.
 * The settlement itself happens through finalize_payment() in the DB.
 */
export const demoProvider: PaymentProvider = {
  name: "demo",
  isDemo: true,
  async initiate(intent: PaymentIntent) {
    await sleep(Math.min(latencyMs(), 400));
    return { providerReference: intent.reference };
  },
  async verify(providerReference: string): Promise<PaymentResult> {
    await sleep(latencyMs());
    return {
      status: "successful",
      providerReference,
      receipt: `DEMORCPT${Date.now().toString().slice(-8)}`,
    };
  },
};
