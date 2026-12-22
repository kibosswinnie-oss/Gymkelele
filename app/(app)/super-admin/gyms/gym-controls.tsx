"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setGymStatusAction } from "../actions";
import type { GymStatus } from "@/lib/types";

export function GymStatusControls({ gymId, status }: { gymId: string; status: string }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  const run = (next: GymStatus) =>
    startTransition(async () => {
      const result = await setGymStatusAction(gymId, next);
      setMessage(result.ok ? "Updated." : result.error ?? "Update failed.");
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "active" ? <Button size="sm" disabled={pending} onClick={() => run("active")}>Approve</Button> : null}
      {status === "active" ? <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("suspended")}>Suspend</Button> : null}
      {status === "suspended" ? <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("active")}>Reactivate</Button> : null}
      {status !== "deactivated" ? <Button size="sm" variant="ghost" disabled={pending} onClick={() => run("deactivated")}>Deactivate</Button> : null}
      {message ? <span className="text-xs text-fg-muted">{message}</span> : null}
    </div>
  );
}
