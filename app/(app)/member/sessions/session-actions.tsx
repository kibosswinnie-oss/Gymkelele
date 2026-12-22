"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { bookSessionAction, joinWaitlistAction } from "@/app/(app)/member/actions";

export function BookButton({ sessionId, full }: { sessionId: string; full: boolean }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const run = (fn: (id: string) => Promise<{ ok: boolean; error?: string }>) => {
    setMessage(null);
    startTransition(async () => {
      const result = await fn(sessionId);
      if (!result.ok) setMessage(result.error ?? "Action failed.");
      else setMessage(full ? "You were added to the waiting list." : "Booking confirmed.");
    });
  };

  return (
    <div className="flex flex-col items-end gap-2">
      {full ? (
        <Button size="sm" variant="secondary" disabled={pending} onClick={() => run(joinWaitlistAction)}>
          {pending ? "Joining…" : "Join waitlist"}
        </Button>
      ) : (
        <Button size="sm" disabled={pending} onClick={() => run(bookSessionAction)}>
          {pending ? "Booking…" : "Book spot"}
        </Button>
      )}
      {message ? <p className="max-w-[220px] text-right text-xs text-fg-muted">{message}</p> : null}
    </div>
  );
}
