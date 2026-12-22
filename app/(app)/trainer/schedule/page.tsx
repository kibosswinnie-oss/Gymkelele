import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatTimeRange } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function TrainerSchedulePage() {
  const user = await requireRole(["trainer"]);
  const supabase = await getSupabase();
  let sessions: Array<{ id: string; name: string; category: string; starts_at: string; ends_at: string; capacity: number; status: string }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load your schedule.";
  else {
    const { data: trainer } = await supabase.from("trainers").select("id").eq("user_id", user.id).maybeSingle();
    if (!trainer) note = "No trainer profile linked yet.";
    else {
      const { data, error } = await supabase
        .from("workout_sessions")
        .select("id,name,category,starts_at,ends_at,capacity,status")
        .eq("trainer_id", trainer.id)
        .order("starts_at", { ascending: true })
        .limit(60);
      if (error) note = "Could not load schedule.";
      else sessions = (data ?? []).map((s) => ({
        id: s.id as string, name: s.name as string, category: s.category as string,
        starts_at: s.starts_at as string, ends_at: s.ends_at as string, capacity: Number(s.capacity), status: s.status as string,
      }));
    }
  }

  return (
    <div>
      <PageHeader title="My schedule" description="All sessions assigned to you, newest timetable first." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {sessions.length === 0 ? (
        <EmptyState title="Nothing scheduled" description="Your gym admin assigns sessions to your trainer profile." />
      ) : (
        <div className="flex flex-col gap-3">
          {sessions.map((s) => (
            <Card key={s.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">{s.name} <span className="ml-2 text-sm font-normal text-fg-muted">{s.category}</span></p>
                <p className="mt-1 text-sm text-fg-muted">{formatTimeRange(s.starts_at, s.ends_at)} · capacity {s.capacity}</p>
              </div>
              <Badge tone={s.status === "scheduled" ? "lime" : "neutral"}>{s.status}</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
