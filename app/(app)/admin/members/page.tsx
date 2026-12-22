import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function AdminMembersPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let rows: Array<{ id: string; name: string; email: string; role: string; subStatus: string | null; endsOn: string | null }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const { data: memberships, error } = await supabase
      .from("gym_memberships")
      .select("id,role,user_id,profile:profiles!gym_memberships_user_id_fkey(full_name,email)")
      .eq("gym_id", gymId)
      .eq("status", "active")
      .limit(200);
    if (error) note = "Could not load members.";
    else {
      const userIds = (memberships ?? []).map((m) => m.user_id as string);
      const { data: subs } = userIds.length
        ? await supabase.from("member_subscriptions").select("member_id,status,ends_on").eq("gym_id", gymId).in("member_id", userIds).order("ends_on", { ascending: false })
        : { data: [] as Array<{ member_id: string; status: string; ends_on: string }> };
      const subByUser = new Map<string, { status: string; ends_on: string }>();
      for (const s of subs ?? []) if (!subByUser.has(s.member_id as string)) subByUser.set(s.member_id as string, { status: s.status as string, ends_on: s.ends_on as string });
      rows = (memberships ?? []).map((m) => {
        const raw = (m as { profile?: unknown }).profile;
        const profile = (Array.isArray(raw) ? raw[0] : raw) as { full_name?: string; email?: string } | null;
        const sub = subByUser.get(m.user_id as string);
        return {
          id: m.id as string,
          name: profile?.full_name ?? "Member",
          email: profile?.email ?? "—",
          role: m.role as string,
          subStatus: sub?.status ?? null,
          endsOn: sub?.ends_on ?? null,
        };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Members" description="Everyone linked to your gym. Subscription status comes from verified payments." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {rows.length === 0 ? (
        <EmptyState title="No members yet" description="Members join by purchasing a plan or being added by an admin." />
      ) : (
        <DataTable headers={["Name", "Email", "Role", "Subscription"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-medium">{r.name}</td>
              <td className="px-4 py-3 text-fg-muted">{r.email}</td>
              <td className="px-4 py-3"><Badge tone="neutral">{r.role}</Badge></td>
              <td className="px-4 py-3">{r.subStatus ? <span className="text-sm">{r.subStatus}{r.endsOn ? ` · ${formatDate(r.endsOn)}` : ""}</span> : <span className="text-sm text-fg-dim">No active plan</span>}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
