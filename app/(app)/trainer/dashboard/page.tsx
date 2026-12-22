import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader, StatCard } from "@/components/app/page-parts";
import { buttonStyles } from "@/components/ui/button";

export default async function TrainerDashboardPage() {
  const user = await requireRole(["trainer"]);
  const supabase = await getSupabase();

  let upcoming: Array<{ id: string; name: string; starts_at: string; ends_at: string; confirmed: number }> = [];
  let memberCount = 0;
  let attendanceCount = 0;
  let trainerName = user.profile.full_name;
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load your schedule.";
  else {
    const { data: trainer } = await supabase.from("trainers").select("id,full_name").eq("user_id", user.id).maybeSingle();
    if (!trainer) {
      note = "No trainer profile is linked to your account yet. Ask your gym admin to link it.";
    } else {
      trainerName = trainer.full_name as string;
      const now = new Date().toISOString();
      const [sessionsRes, bookingsRes, attRes] = await Promise.all([
        supabase
          .from("workout_sessions")
          .select("id,name,starts_at,ends_at")
          .eq("trainer_id", trainer.id)
          .eq("status", "scheduled")
          .gte("starts_at", now)
          .order("starts_at", { ascending: true })
          .limit(8),
        supabase.from("session_bookings").select("member_id").in("status", ["confirmed", "attended"]),
        supabase.from("attendance").select("id", { count: "exact", head: true }),
      ]);
      if (sessionsRes.error) note = "Could not load your schedule.";
      else {
        const sessions = sessionsRes.data ?? [];
        const counts = new Map<string, number>();
        // Count bookings per session for the listed sessions.
        if (sessions.length > 0) {
          const ids = sessions.map((s) => s.id as string);
          const { data: countsData } = await supabase
            .from("session_bookings")
            .select("session_id")
            .in("session_id", ids)
            .in("status", ["confirmed", "attended"]);
          for (const row of countsData ?? []) counts.set(row.session_id as string, (counts.get(row.session_id as string) ?? 0) + 1);
        }
        upcoming = sessions.map((s) => ({
          id: s.id as string,
          name: s.name as string,
          starts_at: s.starts_at as string,
          ends_at: s.ends_at as string,
          confirmed: counts.get(s.id as string) ?? 0,
        }));
        const memberIds = new Set((bookingsRes.data ?? []).map((b) => b.member_id as string));
        memberCount = memberIds.size;
        attendanceCount = attRes.count ?? 0;
      }
    }
  }

  return (
    <div>
      <PageHeader title={`Hello, ${trainerName.split(" ")[0]}`} description="Your upcoming classes, members and attendance." action={<Link href="/trainer/schedule" className={buttonStyles("primary", "md")}>View schedule</Link>} />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming classes" value={upcoming.length} hint="Scheduled sessions assigned to you" />
        <StatCard label="Assigned members" value={memberCount} hint="With a booking on your classes" />
        <StatCard label="Attendance records" value={attendanceCount} hint="Gym-wide visible check-ins" />
      </div>

      <h2 className="mb-4 mt-8 text-base font-semibold">Next classes</h2>
      {upcoming.length === 0 ? (
        <EmptyState title="No upcoming classes" description="Sessions assigned to you by the gym admin will appear here." />
      ) : (
        <div className="flex flex-col gap-3">
          {upcoming.map((s) => (
            <Card key={s.id} className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="mt-1 text-sm text-fg-muted">{formatDateTime(s.starts_at)}</p>
              </div>
              <Badge tone="info">{s.confirmed} booked</Badge>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
