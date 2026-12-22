import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function AdminBookingsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let rows: Array<{ id: string; member: string; session: string; status: string; bookedAt: string }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const { data, error } = await supabase
      .from("session_bookings")
      .select("id,status,booked_at,member:profiles!session_bookings_member_id_fkey(full_name),session:workout_sessions(name,starts_at)")
      .eq("gym_id", gymId)
      .order("booked_at", { ascending: false })
      .limit(100);
    if (error) note = "Could not load bookings.";
    else {
      rows = (data ?? []).map((b) => {
        const rawM = (b as { member?: unknown }).member;
        const member = (Array.isArray(rawM) ? rawM[0] : rawM) as { full_name?: string } | null;
        const rawS = (b as { session?: unknown }).session;
        const sess = (Array.isArray(rawS) ? rawS[0] : rawS) as { name?: string } | null;
        return { id: b.id as string, member: member?.full_name ?? "Member", session: sess?.name ?? "Session", status: b.status as string, bookedAt: b.booked_at as string };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Bookings" description="Recent bookings across your gym." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {rows.length === 0 ? (
        <EmptyState title="No bookings yet" description="Bookings will appear here as members reserve sessions." />
      ) : (
        <DataTable headers={["Member", "Session", "Status", "Booked"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-medium">{r.member}</td>
              <td className="px-4 py-3">{r.session}</td>
              <td className="px-4 py-3"><Badge tone={r.status === "confirmed" ? "lime" : r.status === "attended" ? "info" : "neutral"}>{r.status}</Badge></td>
              <td className="px-4 py-3 text-fg-muted">{formatDateTime(r.bookedAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
