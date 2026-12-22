"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(loginAction, undefined);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";
  const reset = searchParams.get("reset");

  return (
    <Card className="p-7">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Welcome back</p>
        <h1 className="mt-2 text-2xl font-semibold">Sign in to GYMFLOW</h1>
        <p className="mt-2 text-sm text-fg-muted">Access your gym workspace, bookings and payments.</p>
      </div>

      {reset ? <FormAlert tone="success">Password updated. Sign in with your new password.</FormAlert> : null}
      {state && !state.ok ? <div className="mt-4"><FormAlert tone="error">{state.error}</FormAlert></div> : null}

      <form action={action} className="mt-6 flex flex-col gap-4">
        <input type="hidden" name="redirectTo" value={next} />
        <Field label="Email" htmlFor="email" error={state && !state.ok ? state.fieldErrors?.email?.[0] : undefined}>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </Field>
        <Field label="Password" htmlFor="password" error={state && !state.ok ? state.fieldErrors?.password?.[0] : undefined}>
          <Input id="password" name="password" type="password" autoComplete="current-password" required placeholder="Your password" />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-lime hover:text-lime-dim">Forgot password?</Link>
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-fg-muted">
        New to GYMFLOW?{" "}
        <Link href="/register" className="font-medium text-lime hover:text-lime-dim">Create a member account</Link>
      </p>
    </Card>
  );
}
