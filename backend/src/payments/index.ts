import { env } from "../config/env";
import { demoProvider } from "./demo";
import { mpesaProvider } from "./mpesa";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  return env.PAYMENTS_PROVIDER === "mpesa" ? mpesaProvider : demoProvider;
}

export type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";
