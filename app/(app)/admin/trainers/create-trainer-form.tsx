"use client";

import { useActionState } from "react";
import { createTrainerAction } from "../trainer-actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Textarea } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function CreateTrainerForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(createTrainerAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Trainer added.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Full name" htmlFor="fullName"><Input id="fullName" name="fullName" required placeholder="Amina Kariuki" /></Field>
      <Field label="Specialisation" htmlFor="specialization"><Input id="specialization" name="specialization" placeholder="HIIT & Conditioning" /></Field>
      <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" placeholder="trainer@example.com" /></Field>
      <Field label="Phone" htmlFor="phone"><Input id="phone" name="phone" placeholder="2547XXXXXXXX" /></Field>
      <Field label="Biography" htmlFor="bio"><Textarea id="bio" name="bio" rows={3} placeholder="Coaching background…" /></Field>
      <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add trainer"}</Button>
      <p className="text-xs text-fg-dim">To grant trainer login access, an admin creates the auth user (or the person registers as a member) and links it — role changes are never self-service.</p>
    </form>
  );
}
