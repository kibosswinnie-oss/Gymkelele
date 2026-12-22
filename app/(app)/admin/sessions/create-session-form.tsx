"use client";

import { useActionState } from "react";
import { createSessionAction } from "../actions";
import { Button } from "@/components/ui/button";
import { Field, FormAlert, Input, Textarea } from "@/components/ui/form";
import type { ActionResult } from "@/lib/types";

const selectClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface-2 px-3.5 text-sm text-fg outline-none transition focus:border-lime/60 focus:ring-2 focus:ring-lime/20";

export function CreateSessionForm({
  trainers,
  branches,
  categories,
}: {
  trainers: Array<{ id: string; full_name: string }>;
  branches: Array<{ id: string; name: string }>;
  categories: string[];
}) {
  const [state, action, pending] = useActionState<ActionResult | undefined, FormData>(createSessionAction, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      {state?.ok ? <FormAlert tone="success">Session created.</FormAlert> : null}
      {state && !state.ok ? <FormAlert tone="error">{state.error}</FormAlert> : null}
      <Field label="Session name" htmlFor="name"><Input id="name" name="name" required placeholder="Sunrise HIIT" /></Field>
      <Field label="Category" htmlFor="category">
        <select id="category" name="category" className={selectClass} defaultValue="HIIT">
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Description" htmlFor="description"><Textarea id="description" name="description" rows={2} placeholder="What to bring, level, focus…" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starts at" htmlFor="startsAt"><Input id="startsAt" name="startsAt" type="datetime-local" required /></Field>
        <Field label="Ends at" htmlFor="endsAt"><Input id="endsAt" name="endsAt" type="datetime-local" required /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Capacity" htmlFor="capacity"><Input id="capacity" name="capacity" type="number" min="1" max="500" required placeholder="20" /></Field>
        <Field label="Difficulty" htmlFor="difficulty">
          <select id="difficulty" name="difficulty" className={selectClass} defaultValue="all_levels">
            <option value="all_levels">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </Field>
      </div>
      <Field label="Trainer" htmlFor="trainerId" hint="Only active trainers in this gym. Overlaps are blocked.">
        <select id="trainerId" name="trainerId" className={selectClass} defaultValue="">
          <option value="">No trainer assigned</option>
          {trainers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Branch" htmlFor="branchId">
          <select id="branchId" name="branchId" className={selectClass} defaultValue="">
            <option value="">Main / unspecified</option>
            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </Field>
        <Field label="Room" htmlFor="room"><Input id="room" name="room" placeholder="Studio 1" /></Field>
      </div>
      <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create session"}</Button>
    </form>
  );
}
