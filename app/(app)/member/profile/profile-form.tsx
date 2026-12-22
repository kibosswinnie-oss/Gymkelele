"use client";

import { useActionState } from "react";
import { updateProfileAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function ProfileForm({
  initialName,
  initialPhone,
  email,
}: {
  initialName: string;
  initialPhone: string;
  email: string;
}) {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(updateProfileAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Profile updated.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Full name" htmlFor="fullName"><Input id="fullName" name="fullName" defaultValue={initialName} required /></Field>
      <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" value={email} disabled /></Field>
      <Field label="Phone" htmlFor="phone" hint="Kenyan format: 2547XXXXXXXX"><Input id="phone" name="phone" defaultValue={initialPhone} placeholder="254712345678" /></Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
    </form>
  );
}
