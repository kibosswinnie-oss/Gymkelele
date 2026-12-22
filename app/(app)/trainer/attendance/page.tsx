import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatTimeRange } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";
import { CheckInForm } from "./attendance-form";

export default async function TrainerAttendancePage() {
  const user = await requireRole(["trainer"]);
  const supabase = await getSupabase();
  let sessions: Array<{ id: string; name: string; starts_at: string; ends_at: string }> = [];
  let bookingsBySession = new Map<string, Array<{ memberId: string; name: string; status: string; bookingId: string }>>();
  let history: Array<{ id: string; memberName: string; sessionName: string; checkedInAt: string }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase for attendance.";
  else {
    const { data: trainer } = await supabase.from("trainers").select("id").eq("user_id", user.id).maybeSingle();
    if (!trainer) note = "No trainer profile linked yet.";
    else {
      const now = new Date();
      const windowStart = new Date(now.getTime() - 1000 * 60 * 60 * 12).toISOString();
      const windowEnd = new Date(now.getTime() + 1000 * 60 * 60 * 12).toISOString();
      const { data: sessionData, error } = await supabase
        .from("workout_sessions")
        .select("id,name,starts_at,ends_at")
        .eq("trainer_id", trainer.id)
        .eq("status", "scheduled")
        .gte("starts_at", windowStart)
        .lte("starts_at", windowEnd)
        .order("starts_at", { ascending: true })
        .limit(10);
      if (error) note = "Could not load sessions near now.";
      else {
        sessions = (sessionData ?? []).map((s) => ({ id: s.id as string, name: s.name as string, starts_at: s.starts_at as string, ends_at: s.ends_at as string }));
        if (sessions.length > 0) {
          const ids = sessions.map((s) => s.id);
          const { data: bookings } = await supabase
            .from("session_bookings")
            .select("id,member_id,status,session_id,profile:profiles!session_bookings_member_id_fkey(full_name)")
            .in("session_id", ids)
            .in("status", ["confirmed", "attended"]);
          const map = new Map<string, Array<{ memberId: string; name: string; status: string; bookingId: string }>>();
          for (const b of bookings ?? []) {
            const raw = (b as { profile?: unknown }).profile;
            const profile = (Array.isArray(raw) ? raw[0] : raw) as { full_name?: string } | null;
            const sid = b.session_id as string;
            map.set(sid, [...(map.get(sid) ?? []), { memberId: b.member_id as string, name: profile?.full_name ?? "Member", status: b.status as string, bookingId: b.id as string }]);
          }
          bookingsBySession = map;
        }
        const sessionIds = sessions.map((s) => s.id);
        if (sessionIds.length > 0) {
          const { data: att } = await supabase
            .from("attendance")
            .select("id,member_id,session_id,checked_in_at,profile:profiles!attendance_member_id_fkey(full_name),session:workout_sessions(name)")
            .in("session_id", sessionIds)
            .order("checked_in_at", { ascending: false })
            .limit(30);
          history = (att ?? []).map((a) => {
            const rawP = (a as { profile?: unknown }).profile;
            const profile = (Array.isArray(rawP) ? rawP[0] : rawP) as { full_name?: string } | null;
            const rawS = (a as { session?: unknown }).session;
            const sess = (Array.isArray(rawS) ? rawS[0] : rawS) as { name?: string } | null;
            return { id: a.id as string, memberName: profile?.full_name ?? "Member", sessionName: sess?.name ?? "Session", checkedInAt: a.checked_in_at as string };
          });
        }
      }
    }
  }

  return (
    <div>
      <PageHeader title="Attendance" description="Check in booked members for sessions around today. QR check-in remains a future enhancement." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}

      {sessions.length === 0 ? (
        <EmptyState title="No sessions near now" description="Sessions starting within 12 hours appear here for manual check-in." />
      ) : (
        <div className="flex flex-col gap-4">
          {sessions.map((s) => (
            <Card key={s.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{s.name}</p>
                  <p className="mt-1 text-sm text-fg-muted">{formatTimeRange(s.starts_at, s.ends_at)}</p>
                </div>
                <Badge tone="info">{(bookingsBySession.get(s.id) ?? []).length} booked</Badge>
              </div>
              <div className="mt-4">
                <CheckInForm sessionId={s.id} members={(bookingsBySession.get(s.id) ?? []).map((b) => ({ id: b.memberId, name: b.name, status: b.status }))} />
              </div>
            </Card>
          ))}
        </div>
      )}

      <h2 className="mb-3 mt-8 text-base font-semibold">Recent check-ins</h2>
      {history.length === 0 ? (
        <Card className="p-5 text-sm text-fg-muted">No attendance recorded for these sessions yet.</Card>
      ) : (
        <DataTable headers={["Member", "Session", "Checked in"]}>
          {history.map((h) => (
            <tr key={h.id}>
              <td className="px-4 py-3 font-medium">{h.memberName}</td>
              <td className="px-4 py-3">{h.sessionName}</td>
              <td className="px-4 py-3 text-fg-muted">{new Date(h.checkedInAt).toLocaleString("en-KE", { timeZone: "Africa/Nairobi" })}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
