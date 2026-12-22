import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatTimeRange } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { BookButton } from "./session-actions";

type SessionRow = {
  id: string;
  name: string;
  category: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
  difficulty: string;
  status: string;
  gym: { name: string } | null;
  trainer: { full_name: string } | null;
  confirmed_count: number;
};

function availability(capacity: number, confirmed: number, status: string) {
  if (status === "cancelled") return { label: "Cancelled", tone: "danger" as const };
  if (confirmed >= capacity) return { label: "Full", tone: "warn" as const };
  if (confirmed / capacity >= 0.8) return { label: "Almost full", tone: "warn" as const };
  return { label: "Available", tone: "lime" as const };
}

export default async function MemberSessionsPage() {
  await requireRole(["member"]);
  const supabase = await getSupabase();

  let sessions: SessionRow[] = [];
  let note: string | null = null;

  if (!supabase) {
    note = "Connect Supabase to load live sessions.";
  } else {
    // Use availability view when available; fall back to table.
    const { data, error } = await supabase
      .from("session_availability")
      .select("id,name,category,starts_at,ends_at,capacity,difficulty,status,confirmed_count,gym:gyms(name),trainer:trainers(full_name)")
      .gte("starts_at", new Date().toISOString())
      .eq("status", "scheduled")
      .order("starts_at", { ascending: true })
      .limit(40);

    if (error) {
      // Fallback if view isn't applied yet.
      const fb = await supabase
        .from("workout_sessions")
        .select("id,name,category,starts_at,ends_at,capacity,difficulty,status,gym:gyms(name),trainer:trainers(full_name)")
        .gte("starts_at", new Date().toISOString())
        .eq("status", "scheduled")
        .order("starts_at", { ascending: true })
        .limit(40);
      if (fb.error) note = "Could not load sessions. Make sure migrations are applied.";
      else {
        sessions = (fb.data ?? []).map((s) => normalise(s, 0));
      }
    } else {
      sessions = (data ?? []).map((s) => normalise(s, (s as { confirmed_count?: number }).confirmed_count ?? 0));
    }
  }

  return (
    <div>
      <PageHeader title="Sessions" description="Browse upcoming classes and book your spot. Capacity is enforced by the server." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {sessions.length === 0 && !note ? (
        <EmptyState title="No upcoming sessions" description="When gyms publish sessions, they’ll appear here for booking." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sessions.map((s) => {
            const a = availability(s.capacity, s.confirmed_count, s.status);
            const full = s.confirmed_count >= s.capacity;
            return (
              <Card key={s.id} className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold">{s.name}</p>
                    <p className="mt-1 text-xs text-fg-dim">
                      {s.gym?.name ?? "Gym"} · {s.category} · {s.trainer?.full_name ?? "Trainer TBA"}
                    </p>
                  </div>
                  <Badge tone={a.tone}>{a.label}</Badge>
                </div>
                <p className="text-sm text-fg-muted">{formatTimeRange(s.starts_at, s.ends_at)}</p>
                <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4">
                  <p className="text-xs text-fg-dim">
                    {Math.max(s.capacity - s.confirmed_count, 0)} of {s.capacity} spots left · {s.difficulty}
                  </p>
                  <BookButton sessionId={s.id} full={full} />
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function normalise(s: Record<string, unknown>, confirmedCount: number): SessionRow {
  const gymRaw = s.gym;
  const trainerRaw = s.trainer;
  return {
    id: String(s.id),
    name: String(s.name),
    category: String(s.category),
    starts_at: String(s.starts_at),
    ends_at: String(s.ends_at),
    capacity: Number(s.capacity),
    difficulty: String(s.difficulty ?? "all_levels"),
    status: String(s.status),
    gym: Array.isArray(gymRaw) ? (gymRaw[0] as SessionRow["gym"]) ?? null : (gymRaw as SessionRow["gym"]) ?? null,
    trainer: Array.isArray(trainerRaw) ? (trainerRaw[0] as SessionRow["trainer"]) ?? null : (trainerRaw as SessionRow["trainer"]) ?? null,
    confirmed_count: confirmedCount,
  };
}
