export type PaymentIntent = {
  paymentId: string;
  amountKes: number;
  phone: string;
  reference: string;
  description: string;
};

export type PaymentResult = {
  status: "successful" | "failed" | "cancelled";
  providerReference: string;
  receipt?: string;
  failureReason?: string;
};

export interface PaymentProvider {
  readonly name: "demo" | "mpesa";
  readonly isDemo: boolean;
  initiate(intent: PaymentIntent): Promise<{ providerReference: string }>;
  verify(providerReference: string): Promise<PaymentResult>;
}
