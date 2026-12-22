"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelSessionAction } from "../actions";

export function CancelSessionButton({ sessionId }: { sessionId: string }) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  if (!confirming) return <Button size="sm" variant="ghost" onClick={() => setConfirming(true)}>Cancel session</Button>;
  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="danger" disabled={pending} onClick={() => startTransition(async () => {
        const r = await cancelSessionAction(sessionId);
        setMessage(r.ok ? "Session cancelled." : r.error ?? "Could not cancel.");
      })}>{pending ? "Cancelling…" : "Confirm cancel"}</Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
      {message ? <span className="text-xs text-fg-muted">{message}</span> : null}
    </div>
  );
}
