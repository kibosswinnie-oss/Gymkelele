import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatTimeRange } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { CreateSessionForm } from "./create-session-form";
import { CancelSessionButton } from "./cancel-session-button";

const categories = ["Yoga", "Strength Training", "HIIT", "Cardio", "Spin Class", "Personal Training", "Boxing", "Dance Fitness", "Pilates", "General Fitness"];

export default async function AdminSessionsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;

  let sessions: Array<{ id: string; name: string; category: string; trainerName: string | null; starts_at: string; ends_at: string; capacity: number; status: string; confirmed: number }> = [];
  let trainers: Array<{ id: string; full_name: string }> = [];
  let branches: Array<{ id: string; name: string }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const [sessRes, trainRes, branchRes] = await Promise.all([
      supabase.from("workout_sessions").select("id,name,category,starts_at,ends_at,capacity,status,trainer:trainers(full_name)").eq("gym_id", gymId).order("starts_at", { ascending: false }).limit(50),
      supabase.from("trainers").select("id,full_name").eq("gym_id", gymId).eq("is_active", true).order("full_name"),
      supabase.from("gym_branches").select("id,name").eq("gym_id", gymId).order("name"),
    ]);
    if (sessRes.error || trainRes.error) note = "Could not load sessions or trainers.";
    else {
      trainers = (trainRes.data ?? []).map((t) => ({ id: t.id as string, full_name: t.full_name as string }));
      branches = (branchRes.data ?? []).map((b) => ({ id: b.id as string, name: b.name as string }));
      const rows = sessRes.data ?? [];
      // Confirmed counts
      const ids = rows.map((s) => s.id as string);
      const counts = new Map<string, number>();
      if (ids.length) {
        const { data: bookings } = await supabase.from("session_bookings").select("session_id").in("session_id", ids).in("status", ["confirmed", "attended"]);
        for (const b of bookings ?? []) counts.set(b.session_id as string, (counts.get(b.session_id as string) ?? 0) + 1);
      }
      sessions = rows.map((s) => {
        const rawTrainer = (s as { trainer?: unknown }).trainer;
        const trainer = (Array.isArray(rawTrainer) ? rawTrainer[0] : rawTrainer) as { full_name?: string } | null;
        return {
          id: s.id as string, name: s.name as string, category: s.category as string,
          trainerName: trainer?.full_name ?? null,
          starts_at: s.starts_at as string, ends_at: s.ends_at as string,
          capacity: Number(s.capacity), status: s.status as string,
          confirmed: counts.get(s.id as string) ?? 0,
        };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Sessions" description="Schedule classes with trainer-conflict and capacity rules enforced server-side." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold">New session</h2>
          <CreateSessionForm trainers={trainers} branches={branches} categories={categories} />
        </Card>
        <div>
          <h2 className="mb-3 text-base font-semibold">Timetable</h2>
          {sessions.length === 0 ? (
            <EmptyState title="No sessions yet" description="Create your first session. Members with active plans can book it." />
          ) : (
            <div className="flex flex-col gap-3">
              {sessions.map((s) => (
                <Card key={s.id} className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{s.name} <span className="ml-2 text-sm font-normal text-fg-muted">{s.category}</span></p>
                      <p className="mt-1 text-sm text-fg-muted">{formatTimeRange(s.starts_at, s.ends_at)}</p>
                      <p className="mt-1 text-xs text-fg-dim">{s.trainerName ?? "No trainer"} · {s.confirmed}/{s.capacity} booked</p>
                    </div>
                    <Badge tone={s.status === "scheduled" ? "lime" : "neutral"}>{s.status}</Badge>
                  </div>
                  {s.status === "scheduled" ? <CancelSessionButton sessionId={s.id} /> : null}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
