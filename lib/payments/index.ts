import { paymentProvider } from "@/lib/env";
import { demoProvider } from "./demo";
import { mpesaProvider } from "./mpesa";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  return paymentProvider() === "mpesa" ? mpesaProvider : demoProvider;
}

export type { PaymentIntent, PaymentProvider, PaymentResult } from "./types";
