"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(resetPasswordAction, undefined);
  return (
    <Card className="p-7">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">New password</p>
      <h1 className="mt-2 text-2xl font-semibold">Choose a new password</h1>
      <p className="mt-2 text-sm text-fg-muted">Use at least 8 characters with a letter and a number.</p>
      {state && !state.ok ? <div className="mt-4"><FormAlert tone="error">{state.error}</FormAlert></div> : null}
      <form action={action} className="mt-6 flex flex-col gap-4">
        <Field label="New password" htmlFor="password" error={state && !state.ok ? state.fieldErrors?.password?.[0] : undefined}>
          <Input id="password" name="password" type="password" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm new password" htmlFor="confirmPassword" error={state && !state.ok ? state.fieldErrors?.confirmPassword?.[0] : undefined}>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required />
        </Field>
        <Button type="submit" disabled={pending} className="w-full">{pending ? "Updating…" : "Update password"}</Button>
      </form>
    </Card>
  );
}
