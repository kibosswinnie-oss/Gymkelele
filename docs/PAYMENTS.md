# Payments

## States

`pending → successful | failed | cancelled`, and `successful → refunded` (manual,
out of MVP scope).

Only `successful` activates a membership. `finalize_payment()` is the single
write path and is idempotent: a payment can leave `pending` once, so a replayed
callback returns the stored row instead of creating a second subscription.

## Provider abstraction

```
lib/payments/
  types.ts        PaymentProvider interface, PaymentIntent, PaymentResult
  demo.ts         DemoProvider  (default, simulated)
  mpesa.ts        MpesaProvider (Daraja STK Push adapter)
  index.ts        getPaymentProvider() based on PAYMENTS_PROVIDER
```

Interface:

```ts
type PaymentIntent = {
  paymentId: string;
  amountKes: number;
  phone: string;
  reference: string;
  description: string;
};

interface PaymentProvider {
  readonly name: "demo" | "mpesa";
  initiate(intent: PaymentIntent): Promise<{ providerReference: string }>;
  verify(providerReference: string): Promise<PaymentResult>;
}
```

## DEMO flow (current)

1. Member picks a plan → server action re-reads the plan price from Postgres.
2. Server (service role) inserts a `payments` row: `status='pending'`,
   `provider='demo'`, `is_demo=true`, `amount_kes = plan.price_kes`,
   `provider_reference = 'DEMO-XXXXXX'`.
3. Server calls `finalize_payment(payment_id, 'successful' | 'failed', ref, receipt, reason)`
   after a simulated delay.
4. The receipt view shows a **DEMO** badge. The UI never says "paid via M-Pesa".

Transaction reference format: `DEMO-` + 6 uppercase base32 characters.

## Daraja adapter (prepared, not active)

STK Push (`POST /mpesa/stkpush/v1/processrequest`) with:

- `BusinessShortCode` = `MPESA_SHORTCODE`
- `Password` = base64(`shortcode` + `passkey` + `timestamp`)
- `TransactionType` = `CustomerPayBillOnline`
- `Amount` = integer KES (Daraja rejects decimals)
- `PartyA`/`PhoneNumber` = `2547XXXXXXXX` / `2541XXXXXXXX`
- `CallBackURL` = `MPESA_CALLBACK_URL`

Callback rules:

- Validate the callback came from Safaricom (IP allowlist + payload shape).
- The callback is advisory only. Always confirm with Query Status before
  settling (`/mpesa/stkpushquery/v1/query`).
- Map `ResultCode 0` → `successful`; `1032` → `cancelled`; anything else → `failed`.
- Store `CheckoutRequestID`, `MerchantRequestID`, `MpesaReceiptNumber`, `Amount`,
  `PhoneNumber` and the raw payload in `provider_payload`.
- The unique index `payments (provider, provider_reference)` collapses duplicate
  callbacks at the database level.
- Never trust the amount in the callback: compare it to the stored `amount_kes`.

## Security

- `MPESA_CONSUMER_SECRET`, `MPESA_PASSKEY` and the service-role key are server-only.
- No PINs, card numbers or credentials are stored or logged.
- Callback route is idempotent and rate-limited.
- `finalize_payment` execute is revoked from `anon` and `authenticated`.
- Every settlement writes an `audit_logs` row.

## Going live checklist

1. Daraja app approved; sandbox credentials issued.
2. Set `PAYMENTS_PROVIDER=mpesa` plus the five `MPESA_*` values.
3. Register the HTTPS callback URL (Vercel domain) in the Daraja portal.
4. Replay the sandbox test vectors: success, user cancel, insufficient funds,
   timeout, duplicate callback.
5. Reconcile one week of transactions against the M-Pesa statement.
