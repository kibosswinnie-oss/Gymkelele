"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FormAlert, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function RegisterForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(registerAction, undefined);

  if (state?.ok) {
    return (
      <Card className="p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Account created</p>
        <h1 className="mt-2 text-2xl font-semibold">Check your email</h1>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">
          If email confirmation is enabled for this project, confirm your address using the link we sent.
          Then sign in to choose a gym and membership plan.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg-muted">
          If confirmation is disabled in development, you can sign in right away.
        </p>
        <Link href="/login" className="mt-6 inline-flex">
          <Button type="button" className="w-full">Go to sign in</Button>
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-7">
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Get started</p>
        <h1 className="mt-2 text-2xl font-semibold">Create your member account</h1>
        <p className="mt-2 text-sm text-fg-muted">
          Members can browse gyms, buy plans and book sessions. Gym admin/trainer access is assigned by an authorised administrator.
        </p>
      </div>

      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}

      <form action={action} className="mt-6 flex flex-col gap-4">
        <Field label="Full name" htmlFor="fullName" error={state && !state.ok ? state.fieldErrors?.fullName?.[0] : undefined}>
          <Input id="fullName" name="fullName" autoComplete="name" required placeholder="Jane Wanjiku" />
        </Field>
        <Field label="Email" htmlFor="email" error={state && !state.ok ? state.fieldErrors?.email?.[0] : undefined}>
          <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        </Field>
        <Field label="Phone (optional)" htmlFor="phone" hint="Kenyan format: 2547XXXXXXXX" error={state && !state.ok ? state.fieldErrors?.phone?.[0] : undefined}>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="254712345678" />
        </Field>
        <Field label="Password" htmlFor="password" hint="At least 8 characters, with a letter and a number." error={state && !state.ok ? state.fieldErrors?.password?.[0] : undefined}>
          <Input id="password" name="password" type="password" autoComplete="new-password" required placeholder="Create a password" />
        </Field>
        <Field label="Confirm password" htmlFor="confirmPassword" error={state && !state.ok ? state.fieldErrors?.confirmPassword?.[0] : undefined}>
          <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required placeholder="Repeat password" />
        </Field>
        <Button type="submit" disabled={pending} className="mt-2 w-full">
          {pending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-fg-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-lime hover:text-lime-dim">Sign in</Link>
      </p>
    </Card>
  );
}
