"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelBookingAction } from "@/app/(app)/member/actions";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  if (!confirming) {
    return (
      <Button size="sm" variant="secondary" onClick={() => setConfirming(true)}>
        Cancel booking
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="danger"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await cancelBookingAction(bookingId);
            if (!result.ok) setMessage(result.error ?? "Could not cancel.");
            else setMessage("Booking cancelled.");
          })
        }
      >
        {pending ? "Cancelling…" : "Confirm cancel"}
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirming(false)} disabled={pending}>Keep</Button>
      {message ? <span className="text-xs text-fg-muted">{message}</span> : null}
    </div>
  );
}
