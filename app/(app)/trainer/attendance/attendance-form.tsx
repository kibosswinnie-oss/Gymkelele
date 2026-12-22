"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { checkInAction } from "./actions";

export function CheckInForm({
  sessionId,
  members,
}: {
  sessionId: string;
  members: Array<{ id: string; name: string; status: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  if (members.length === 0) return <p className="text-sm text-fg-muted">No confirmed bookings for this session yet.</p>;

  return (
    <div className="flex flex-col gap-2">
      {members.map((m) => (
        <div key={m.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/60 px-4 py-3">
          <span className="text-sm">{m.name} {m.status === "attended" ? <span className="ml-2 text-xs text-lime">Checked in</span> : null}</span>
          {m.status !== "attended" ? (
            <Button
              size="sm"
              variant="secondary"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await checkInAction(sessionId, m.id);
                  setMessage(result.ok ? `${m.name} checked in.` : result.error ?? "Check-in failed.");
                })
              }
            >
              Check in
            </Button>
          ) : null}
        </div>
      ))}
      {message ? <p className="text-xs text-fg-muted">{message}</p> : null}
    </div>
  );
}
