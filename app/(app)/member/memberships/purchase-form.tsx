"use client";

import { useActionState } from "react";
import { initiateDemoPaymentAction } from "@/app/(app)/member/actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input } from "@/components/ui/form";
import { formatKes } from "@/lib/format";
import type { ActionResult } from "@/lib/types";

export function PurchaseForm({ planId, planName, priceKes }: { planId: string; planName: string; priceKes: number }) {
  const [state, action, pending] = useActionState<ActionResult<{ paymentId: string }> | undefined, FormData>(initiateDemoPaymentAction, undefined);

  if (state?.ok) {
    return (
      <FormAlert tone="success">
        DEMO payment succeeded for <strong>{planName}</strong> ({formatKes(priceKes)}). Your membership is now active. This was a simulator transaction — no real M-Pesa payment was made.
      </FormAlert>
    );
  }

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="planId" value={planId} />
      <Field label="M-Pesa phone number" htmlFor={`phone-${planId}`} hint="2547XXXXXXXX">
        <Input id={`phone-${planId}`} name="phone" type="tel" required placeholder="254712345678" autoComplete="tel" />
      </Field>
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Processing DEMO payment…" : `Pay ${formatKes(priceKes)} with M-Pesa (DEMO)`}
      </Button>
      <p className="text-xs text-fg-dim">DEMO simulator — in development this does not call Safaricom or move real money.</p>
    </form>
  );
}
