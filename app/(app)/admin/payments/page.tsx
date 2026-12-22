import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDateTime, formatKes } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function AdminPaymentsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let rows: Array<{ id: string; amount: number; status: string; provider: string; isDemo: boolean; ref: string | null; createdAt: string; member: string }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const { data, error } = await supabase
      .from("payments")
      .select("id,amount_kes,status,provider,is_demo,provider_reference,created_at,member:profiles!payments_member_id_fkey(full_name)")
      .eq("gym_id", gymId)
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) note = "Could not load payments.";
    else {
      rows = (data ?? []).map((p) => {
        const raw = (p as { member?: unknown }).member;
        const member = (Array.isArray(raw) ? raw[0] : raw) as { full_name?: string } | null;
        return { id: p.id as string, amount: Number(p.amount_kes), status: p.status as string, provider: p.provider as string, isDemo: Boolean(p.is_demo), ref: p.provider_reference as string | null, createdAt: p.created_at as string, member: member?.full_name ?? "Member" };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Payments" description="Payment records for this gym. DEMO rows are simulator transactions." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {rows.length === 0 ? (
        <EmptyState title="No payments yet" description="Successful verified payments will appear here with receipts references." />
      ) : (
        <DataTable headers={["Member", "Amount", "Provider", "Reference", "Status", "Date"]}>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3 font-medium">{r.member}</td>
              <td className="px-4 py-3 tabular-nums">{formatKes(r.amount)}</td>
              <td className="px-4 py-3">{r.isDemo ? <Badge tone="warn">DEMO</Badge> : <Badge tone="info">{r.provider}</Badge>}</td>
              <td className="px-4 py-3 text-fg-muted">{r.ref ?? "—"}</td>
              <td className="px-4 py-3"><Badge tone={r.status === "successful" ? "lime" : r.status === "failed" ? "danger" : "neutral"}>{r.status}</Badge></td>
              <td className="px-4 py-3 text-fg-muted">{formatDateTime(r.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
