import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDateTime, formatKes } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function MemberPaymentsPage() {
  const user = await requireRole(["member"]);
  const supabase = await getSupabase();
  let payments: Array<{ id: string; amount_kes: number; status: string; provider: string; is_demo: boolean; provider_reference: string | null; mpesa_receipt: string | null; created_at: string; plan: { name: string } | null }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load payment history.";
  else {
    const { data, error } = await supabase
      .from("payments")
      .select("id,amount_kes,status,provider,is_demo,provider_reference,mpesa_receipt,created_at,plan:membership_plans(name)")
      .eq("member_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) note = "Could not load payments.";
    else {
      payments = (data ?? []).map((p) => {
        const rawPlan = (p as { plan?: unknown }).plan;
        const plan = Array.isArray(rawPlan) ? rawPlan[0] ?? null : (rawPlan as { name: string } | null);
        return {
          id: p.id as string,
          amount_kes: Number(p.amount_kes),
          status: p.status as string,
          provider: p.provider as string,
          is_demo: Boolean(p.is_demo),
          provider_reference: p.provider_reference as string | null,
          mpesa_receipt: p.mpesa_receipt as string | null,
          created_at: p.created_at as string,
          plan,
        };
      });
    }
  }

  const tone = (s: string) => (s === "successful" ? "lime" : s === "failed" ? "danger" : s === "pending" ? "warn" : "neutral");

  return (
    <div>
      <PageHeader title="Payment history" description="Receipts and transaction references. DEMO rows are simulator transactions." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {payments.length === 0 ? (
        <EmptyState title="No payments yet" description="Payments will appear here after you purchase a membership plan." />
      ) : (
        <div className="flex flex-col gap-3">
          {payments.map((p) => (
            <Card key={p.id} className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-medium">{formatKes(p.amount_kes)} <span className="ml-2 text-sm font-normal text-fg-muted">{p.plan?.name ?? "Membership"}</span></p>
                <p className="mt-1 text-xs text-fg-dim">
                  {formatDateTime(p.created_at)} · Ref {p.provider_reference ?? "—"}{p.mpesa_receipt ? ` · Receipt ${p.mpesa_receipt}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {p.is_demo ? <Badge tone="warn">DEMO</Badge> : <Badge tone="info">M-Pesa</Badge>}
                <Badge tone={tone(p.status)}>{p.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
