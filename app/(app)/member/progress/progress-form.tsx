"use client";

import { useActionState } from "react";
import { recordProgressAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Textarea } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

export function ProgressForm() {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(recordProgressAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Entry saved.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Weight (kg)" htmlFor="weightKg"><Input id="weightKg" name="weightKg" type="number" step="0.1" min="20" max="400" placeholder="72.5" /></Field>
      <Field label="Body fat (%)" htmlFor="bodyFatPct"><Input id="bodyFatPct" name="bodyFatPct" type="number" step="0.1" min="1" max="70" placeholder="18.0" /></Field>
      <Field label="Resting heart rate (bpm)" htmlFor="restingHr"><Input id="restingHr" name="restingHr" type="number" min="30" max="200" placeholder="62" /></Field>
      <Field label="Notes" htmlFor="notes"><Textarea id="notes" name="notes" rows={3} placeholder="How did training feel today?" /></Field>
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save entry"}</Button>
    </form>
  );
}
