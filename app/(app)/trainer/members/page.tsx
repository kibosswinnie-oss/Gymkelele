import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function TrainerMembersPage() {
  const user = await requireRole(["trainer"]);
  const supabase = await getSupabase();
  let rows: Array<{ memberId: string; name: string; email: string }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load members.";
  else {
    const { data: trainer } = await supabase.from("trainers").select("id").eq("user_id", user.id).maybeSingle();
    if (!trainer) note = "No trainer profile linked yet.";
    else {
      const { data: sessions } = await supabase.from("workout_sessions").select("id").eq("trainer_id", trainer.id);
      const sessionIds = (sessions ?? []).map((s) => s.id as string);
      if (sessionIds.length > 0) {
        const { data: bookings, error } = await supabase
          .from("session_bookings")
          .select("member_id, profile:profiles!session_bookings_member_id_fkey(full_name,email)")
          .in("session_id", sessionIds)
          .in("status", ["confirmed", "attended"]);
        if (error) note = "Could not load assigned members.";
        else {
          const seen = new Map<string, { name: string; email: string }>();
          for (const b of bookings ?? []) {
            const raw = (b as { profile?: unknown }).profile;
            const profile = Array.isArray(raw) ? raw[0] : raw;
            const p = profile as { full_name?: string; email?: string } | null;
            seen.set(b.member_id as string, { name: p?.full_name ?? "Member", email: p?.email ?? "—" });
          }
          rows = Array.from(seen.entries()).map(([memberId, v]) => ({ memberId, name: v.name, email: v.email }));
        }
      }
    }
  }

  return (
    <div>
      <PageHeader title="Assigned members" description="Members booked into sessions you lead in this gym." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {rows.length === 0 ? (
        <EmptyState title="No assigned members yet" description="Members appear here once they book your sessions." />
      ) : (
        <DataTable headers={["Member", "Email"]}>
          {rows.map((r) => (
            <tr key={r.memberId}>
              <td className="px-4 py-3 font-medium">{r.name}</td>
              <td className="px-4 py-3 text-fg-muted">{r.email}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
