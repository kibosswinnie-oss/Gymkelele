"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(forgotPasswordAction, undefined);

  return (
    <Card className="p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Account recovery</p>
      <h1 className="mt-2 text-2xl font-semibold">Reset your password</h1>
      <p className="mt-2 text-sm text-fg-muted">Enter your email and we’ll send a reset link if an account exists.</p>

      {state?.ok ? <div className="mt-4"><FormAlert tone="success">If that email is registered, a reset link has been sent.</FormAlert></div> : null}
      {state && !state.ok ? <div className="mt-4"><FormAlert tone="error">{state.error}</FormAlert></div> : null}

      <form action={action} className="mt-6 flex flex-col gap-4">
        <Field label="Email" htmlFor="email" error={state && !state.ok ? state.fieldErrors?.email?.[0] : undefined}>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </Field>
        <Button type="submit" disabled={pending} className="w-full">{pending ? "Sending…" : "Send reset link"}</Button>
      </form>
      <p className="mt-6 text-center text-sm text-fg-muted">
        <Link href="/login" className="font-medium text-lime hover:text-lime-dim">Back to sign in</Link>
      </p>
    </Card>
  );
}
