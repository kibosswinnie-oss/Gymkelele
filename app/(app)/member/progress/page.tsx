import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";
import { ProgressForm } from "./progress-form";

export default async function MemberProgressPage() {
  const user = await requireRole(["member"]);
  const supabase = await getSupabase();
  let rows: Array<{ id: string; recorded_on: string; weight_kg: number | null; body_fat_pct: number | null; resting_hr: number | null; notes: string | null }> = [];
  let attendance: Array<{ id: string; checked_in_at: string; session: { name: string } | null }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load progress.";
  else {
    const [p, a] = await Promise.all([
      supabase.from("fitness_progress").select("id,recorded_on,weight_kg,body_fat_pct,resting_hr,notes").eq("member_id", user.id).order("recorded_on", { ascending: false }).limit(30),
      supabase.from("attendance").select("id,checked_in_at,session:workout_sessions(name)").eq("member_id", user.id).order("checked_in_at", { ascending: false }).limit(20),
    ]);
    if (p.error || a.error) note = "Could not load progress.";
    else {
      rows = (p.data ?? []).map((x) => ({
        id: x.id as string,
        recorded_on: x.recorded_on as string,
        weight_kg: x.weight_kg == null ? null : Number(x.weight_kg),
        body_fat_pct: x.body_fat_pct == null ? null : Number(x.body_fat_pct),
        resting_hr: x.resting_hr == null ? null : Number(x.resting_hr),
        notes: x.notes as string | null,
      }));
      attendance = (a.data ?? []).map((x) => {
        const raw = (x as { session?: unknown }).session;
        const session = Array.isArray(raw) ? raw[0] ?? null : (raw as { name: string } | null);
        return { id: x.id as string, checked_in_at: x.checked_in_at as string, session };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Fitness progress" description="Record weight, body fat and resting heart rate. Also see recent attendance." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold">Log today’s entry</h2>
          <ProgressForm />
        </Card>
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="mb-3 text-base font-semibold">History</h2>
            {rows.length === 0 ? (
              <EmptyState title="No entries yet" description="Your first log entry will start the trend." />
            ) : (
              <DataTable headers={["Date", "Weight", "Body fat", "Resting HR", "Notes"]}>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">{formatDate(r.recorded_on)}</td>
                    <td className="px-4 py-3">{r.weight_kg ?? "—"}</td>
                    <td className="px-4 py-3">{r.body_fat_pct ? `${r.body_fat_pct}%` : "—"}</td>
                    <td className="px-4 py-3">{r.resting_hr ?? "—"}</td>
                    <td className="px-4 py-3 text-fg-muted">{r.notes ?? "—"}</td>
                  </tr>
                ))}
              </DataTable>
            )}
          </div>
          <div>
            <h2 className="mb-3 text-base font-semibold">Recent attendance</h2>
            {attendance.length === 0 ? (
              <Card className="p-5 text-sm text-fg-muted">No attendance recorded yet.</Card>
            ) : (
              <div className="flex flex-col gap-2">
                {attendance.map((a) => (
                  <Card key={a.id} className="flex items-center justify-between gap-4 p-4">
                    <span className="text-sm font-medium">{a.session?.name ?? "Session"}</span>
                    <Badge tone="lime">{formatDate(a.checked_in_at)}</Badge>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
