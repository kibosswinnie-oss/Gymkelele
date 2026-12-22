"use client";

import { useActionState } from "react";
import { updateGymProfileAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Textarea } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

type Gym = { id: string; name: string; description: string | null; address: string | null; city: string | null; county: string | null; phone: string | null; email: string | null };

export function GymSettingsForm({ gym }: { gym: Gym }) {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(updateGymProfileAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Gym profile updated.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Gym name" htmlFor="name"><Input id="name" name="name" defaultValue={gym.name} required /></Field>
      <Field label="Description" htmlFor="description"><Textarea id="description" name="description" rows={3} defaultValue={gym.description ?? ""} /></Field>
      <Field label="Address" htmlFor="address"><Input id="address" name="address" defaultValue={gym.address ?? ""} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Town / City" htmlFor="city"><Input id="city" name="city" defaultValue={gym.city ?? ""} placeholder="Homa Bay" /></Field>
        <Field label="County" htmlFor="county"><Input id="county" name="county" defaultValue={gym.county ?? ""} placeholder="Homa Bay" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Phone" htmlFor="phone"><Input id="phone" name="phone" defaultValue={gym.phone ?? ""} /></Field>
        <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" defaultValue={gym.email ?? ""} /></Field>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save gym profile"}</Button>
    </form>
  );
}
