import { env } from "../config/env";
import type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Development simulator. It never calls Safaricom and never fakes a callback.
 * Every payment it settles is stored with is_demo = true.
 */
export const demoProvider: PaymentProvider = {
  name: "demo",
  isDemo: true,

  async initiate(intent: PaymentIntent) {
    await sleep(Math.min(env.DEMO_PAYMENT_LATENCY_MS, 400));
    return { providerReference: intent.reference };
  },

  async verify(providerReference: string): Promise<PaymentResult> {
    await sleep(env.DEMO_PAYMENT_LATENCY_MS);
    return {
      status: "successful",
      providerReference,
      receipt: `DEMORCPT${Date.now().toString().slice(-8)}`,
    };
  },
};
