"use client";

import { useActionState } from "react";
import { createPlanAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Textarea } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function CreatePlanForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(createPlanAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Plan created.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Plan name" htmlFor="name"><Input id="name" name="name" required placeholder="Monthly Standard" /></Field>
      <Field label="Description" htmlFor="description"><Textarea id="description" name="description" rows={2} placeholder="Unlimited floor access…" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Price (KES)" htmlFor="priceKes"><Input id="priceKes" name="priceKes" type="number" min="0" required placeholder="3500" /></Field>
        <Field label="Duration (days)" htmlFor="durationDays"><Input id="durationDays" name="durationDays" type="number" min="1" max="730" required placeholder="30" /></Field>
      </div>
      <Field label="Benefits (one per line)" htmlFor="benefits"><Textarea id="benefits" name="benefits" rows={3} placeholder={"Unlimited gym access\n8 group classes"} /></Field>
      <label className="flex items-center gap-2 text-sm text-fg-muted">
        <input type="checkbox" name="isActive" defaultChecked className="size-4 accent-lime" />
        Active (visible to members)
      </label>
      <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create plan"}</Button>
    </form>
  );
}
