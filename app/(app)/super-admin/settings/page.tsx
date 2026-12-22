import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-parts";

export default async function SuperAdminSettingsPage() {
  await requireRole(["super_admin"]);
  const supabase = await getSupabase();
  let auditCount = 0;
  let note: string | null = null;
  if (!supabase) note = "Connect Supabase to view audit activity.";
  else {
    const { count, error } = await supabase.from("audit_logs").select("id", { count: "exact", head: true });
    if (error) note = "Audit logs are not accessible yet.";
    else auditCount = count ?? 0;
  }

  return (
    <div>
      <PageHeader title="Platform settings" description="Configuration, security posture and audit visibility." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Payments</h2>
            <Badge tone="warn">DEMO provider</Badge>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            Development uses the labelled DEMO simulator. Switch to Daraja by setting
            <code className="mx-1 text-lime">PAYMENTS_PROVIDER=mpesa</code> and server-only MPESA_* credentials, then complete the checklist in docs/PAYMENTS.md.
            No demo transaction is a real M-Pesa payment.
          </p>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Audit logs</h2>
            <Badge tone="info">{auditCount} entries</Badge>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            Payment settlements and platform actions are written to audit_logs. Review entries in Supabase for full metadata.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold">Subscription tiers</h2>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            Platform subscription billing for gyms is planned. Gym approval/suspension is available now under Gyms.
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold">Incidents</h2>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">
            No incident reporting workflow is configured yet. Use audit logs and server logs for operational review.
          </p>
        </Card>
      </div>
    </div>
  );
}
