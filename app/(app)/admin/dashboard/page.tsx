import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatKes } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { PageHeader, StatCard } from "@/components/app/page-parts";
import { buttonStyles } from "@/components/ui/button";

export default async function AdminDashboardPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? user.memberships[0]?.gym_id ?? null;
  const gymName = user.memberships.find((m) => m.gym_id === gymId)?.gym?.name ?? "Your gym";

  let stats = { members: 0, activeSubs: 0, expiring: 0, trainers: 0, revenueMonth: 0, todayBookings: 0, upcomingSessions: 0 };
  let popular: Array<{ name: string; count: number }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load gym analytics.";
  else if (!gymId) note = "No gym membership found for this admin account.";
  else {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(todayStart.getFullYear(), todayStart.getMonth(), 1).toISOString();
    const expirySoon = new Date(todayStart.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const [mem, subs, expiring, trainers, revenue, bookingsToday, upcoming, sessionsForPopularity] = await Promise.all([
      supabase.from("gym_memberships").select("id", { count: "exact", head: true }).eq("gym_id", gymId).eq("status", "active"),
      supabase.from("member_subscriptions").select("id", { count: "exact", head: true }).eq("gym_id", gymId).eq("status", "active"),
      supabase.from("member_subscriptions").select("id", { count: "exact", head: true }).eq("gym_id", gymId).eq("status", "active").lte("ends_on", expirySoon),
      supabase.from("trainers").select("id", { count: "exact", head: true }).eq("gym_id", gymId).eq("is_active", true),
      supabase.from("payments").select("amount_kes").eq("gym_id", gymId).eq("status", "successful").gte("created_at", monthStart),
      supabase.from("session_bookings").select("id", { count: "exact", head: true }).eq("gym_id", gymId).gte("booked_at", todayStart.toISOString()),
      supabase.from("workout_sessions").select("id", { count: "exact", head: true }).eq("gym_id", gymId).eq("status", "scheduled").gte("starts_at", todayStart.toISOString()),
      supabase.from("session_bookings").select("session:workout_sessions(name)").eq("gym_id", gymId).in("status", ["confirmed", "attended"]).limit(200),
    ]);

    const firstError = mem.error || subs.error || trainers.error || revenue.error;
    if (firstError) note = "Could not load analytics. Confirm the gym membership and migrations.";
    else {
      const revenueRows = revenue.data ?? [];
      stats = {
        members: mem.count ?? 0,
        activeSubs: subs.count ?? 0,
        expiring: expiring.count ?? 0,
        trainers: trainers.count ?? 0,
        revenueMonth: revenueRows.reduce((sum, r) => sum + Number(r.amount_kes ?? 0), 0),
        todayBookings: bookingsToday.count ?? 0,
        upcomingSessions: upcoming.count ?? 0,
      };
      const counts = new Map<string, number>();
      for (const row of sessionsForPopularity.data ?? []) {
        const raw = (row as { session?: unknown }).session;
        const sess = (Array.isArray(raw) ? raw[0] : raw) as { name?: string } | null;
        const name = sess?.name ?? "Session";
        counts.set(name, (counts.get(name) ?? 0) + 1);
      }
      popular = Array.from(counts.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
    }
  }

  return (
    <div>
      <PageHeader title={gymName} description="Operations at a glance — members, revenue, bookings and sessions." action={<Link href="/admin/sessions" className={buttonStyles("primary", "md")}>Schedule session</Link>} />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Members" value={stats.members} hint="Active gym memberships" />
        <StatCard label="Active memberships" value={stats.activeSubs} hint="Paid subscriptions currently active" tone="lime" />
        <StatCard label="Expiring in 14 days" value={stats.expiring} hint="Follow up renewals" tone={stats.expiring > 0 ? "warn" : "default"} />
        <StatCard label="Revenue this month" value={formatKes(stats.revenueMonth)} hint="Successful payments (incl. DEMO)" />
        <StatCard label="Bookings today" value={stats.todayBookings} />
        <StatCard label="Upcoming sessions" value={stats.upcomingSessions} />
        <StatCard label="Active trainers" value={stats.trainers} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-semibold">Popular sessions</h2>
          {popular.length === 0 ? (
            <p className="mt-3 text-sm text-fg-muted">No confirmed bookings yet. Popularity will appear once members book.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {popular.map((p) => (
                <li key={p.name} className="flex items-center justify-between gap-4 text-sm">
                  <span className="font-medium">{p.name}</span>
                  <Badge tone="info">{p.count} bookings</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold">Quick actions</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/admin/memberships" className={buttonStyles("secondary", "sm")}>Create plan</Link>
            <Link href="/admin/trainers" className={buttonStyles("secondary", "sm")}>Manage trainers</Link>
            <Link href="/admin/bookings" className={buttonStyles("secondary", "sm")}>View bookings</Link>
            <Link href="/admin/payments" className={buttonStyles("secondary", "sm")}>View payments</Link>
            <Link href="/admin/analytics" className={buttonStyles("ghost", "sm")}>Analytics</Link>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted">All figures are scoped to this gym by RLS and server-side gym context — never by a client-supplied gym_id.</p>
        </Card>
      </div>
    </div>
  );
}
