import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate, formatKes } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader, StatCard } from "@/components/app/page-parts";

export default async function AdminAnalyticsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;

  let revenue = 0;
  let successful = 0;
  let attendanceByDay: Array<{ day: string; count: number }> = [];
  let expiring: Array<{ id: string; member: string; plan: string; ends_on: string }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link an admin gym membership to view analytics.";
  else {
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
    const [payRes, attRes, expRes] = await Promise.all([
      supabase.from("payments").select("amount_kes,status").eq("gym_id", gymId).gte("created_at", monthStart),
      supabase.from("attendance").select("checked_in_at").eq("gym_id", gymId).order("checked_in_at", { ascending: false }).limit(200),
      supabase.from("member_subscriptions").select("id,ends_on,plan:membership_plans(name),member:profiles!member_subscriptions_member_id_fkey(full_name)").eq("gym_id", gymId).eq("status", "active").order("ends_on", { ascending: true }).limit(10),
    ]);
    if (payRes.error || attRes.error || expRes.error) note = "Could not load analytics.";
    else {
      const rows = payRes.data ?? [];
      successful = rows.filter((r) => r.status === "successful").length;
      revenue = rows.filter((r) => r.status === "successful").reduce((s, r) => s + Number(r.amount_kes ?? 0), 0);
      const byDay = new Map<string, number>();
      for (const a of attRes.data ?? []) {
        const day = formatDate(a.checked_in_at as string);
        byDay.set(day, (byDay.get(day) ?? 0) + 1);
      }
      attendanceByDay = Array.from(byDay.entries()).map(([day, count]) => ({ day, count })).slice(0, 7);
      expiring = (expRes.data ?? []).map((x) => {
        const rawPlan = (x as { plan?: unknown }).plan;
        const plan = (Array.isArray(rawPlan) ? rawPlan[0] : rawPlan) as { name?: string } | null;
        const rawMember = (x as { member?: unknown }).member;
        const member = (Array.isArray(rawMember) ? rawMember[0] : rawMember) as { full_name?: string } | null;
        return { id: x.id as string, member: member?.full_name ?? "Member", plan: plan?.name ?? "Plan", ends_on: x.ends_on as string };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Analytics" description="Revenue, attendance trends and upcoming expiries for your gym only." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Revenue this month" value={formatKes(revenue)} hint="Successful payments" tone="lime" />
        <StatCard label="Successful payments" value={successful} hint="This month" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-base font-semibold">Attendance by day (recent)</h2>
          {attendanceByDay.length === 0 ? (
            <EmptyState title="No attendance yet" description="Check-ins will build daily attendance trends." />
          ) : (
            <DataTable headers={["Day", "Check-ins"]}>
              {attendanceByDay.map((d) => (
                <tr key={d.day}><td className="px-4 py-3">{d.day}</td><td className="px-4 py-3 tabular-nums">{d.count}</td></tr>
              ))}
            </DataTable>
          )}
        </div>
        <div>
          <h2 className="mb-3 text-base font-semibold">Next membership expiries</h2>
          {expiring.length === 0 ? (
            <EmptyState title="No active subscriptions" description="Expiries will appear once members subscribe." />
          ) : (
            <DataTable headers={["Member", "Plan", "Ends"]}>
              {expiring.map((e) => (
                <tr key={e.id}><td className="px-4 py-3 font-medium">{e.member}</td><td className="px-4 py-3">{e.plan}</td><td className="px-4 py-3 text-fg-muted">{formatDate(e.ends_on)}</td></tr>
              ))}
            </DataTable>
          )}
        </div>
      </div>
    </div>
  );
}
