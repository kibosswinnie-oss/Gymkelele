import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Badge, Card } from "@/components/ui/card";
import { PageHeader, StatCard } from "@/components/app/page-parts";

export default async function SuperAdminDashboardPage() {
  await requireRole(["super_admin"]);
  const supabase = await getSupabase();
  let stats = { gyms: 0, active: 0, pending: 0, suspended: 0, users: 0, payments: 0 };
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load platform statistics.";
  else {
    const [gyms, active, pending, suspended, users, payments] = await Promise.all([
      supabase.from("gyms").select("id", { count: "exact", head: true }),
      supabase.from("gyms").select("id", { count: "exact", head: true }).eq("status", "active"),
      supabase.from("gyms").select("id", { count: "exact", head: true }).in("status", ["pending", "pending_approval"]),
      supabase.from("gyms").select("id", { count: "exact", head: true }).eq("status", "suspended"),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("payments").select("id", { count: "exact", head: true }),
    ]);
    if (gyms.error || users.error) note = "Could not load platform statistics.";
    else stats = { gyms: gyms.count ?? 0, active: active.count ?? 0, pending: pending.count ?? 0, suspended: suspended.count ?? 0, users: users.count ?? 0, payments: payments.count ?? 0 };
  }

  return (
    <div>
      <PageHeader title="Platform overview" description="Registered gyms, users and activity across GYMFLOW." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Registered gyms" value={stats.gyms} />
        <StatCard label="Active gyms" value={stats.active} tone="lime" />
        <StatCard label="Pending approval" value={stats.pending} tone={stats.pending ? "warn" : "default"} />
        <StatCard label="Suspended gyms" value={stats.suspended} tone={stats.suspended ? "danger" : "default"} />
        <StatCard label="Registered users" value={stats.users} />
        <StatCard label="Payment records" value={stats.payments} hint="Includes DEMO transactions" />
      </div>
      <Card className="mt-8 max-w-2xl p-6">
        <h2 className="text-base font-semibold">Governance</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">
          Super admin access is granted only through trusted database/service-role processes — never through public registration.
          Review gyms under <strong className="text-fg">Gyms</strong>, approve or suspend accounts, and monitor users under <strong className="text-fg">Users</strong>.
        </p>
        <div className="mt-4"><Badge tone="info">Platform subscription tiers: planned</Badge></div>
      </Card>
    </div>
  );
}
