import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate, formatDateTime } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { EmptyState, PageHeader, StatCard } from "@/components/app/page-parts";
import { buttonStyles } from "@/components/ui/button";

export default async function MemberDashboardPage() {
  const user = await requireRole(["member"]);
  const supabase = await getSupabase();

  let upcomingBookings: Array<{ id: string; status: string; session: { name: string; starts_at: string } | null }> = [];
  let activeSub: { ends_on: string; plan: { name: string } | null } | null = null;
  let paymentsCount = 0;
  let attendanceCount = 0;
  let dbNote: string | null = null;

  if (!supabase) {
    dbNote = "Supabase is not configured. Connect your project in .env.local and run migrations to load live data.";
  } else {
    const now = new Date().toISOString();
    const [bookingsRes, subRes, paymentsRes, attendanceRes] = await Promise.all([
      supabase
        .from("session_bookings")
        .select("id, status, session:workout_sessions(name, starts_at)")
        .eq("member_id", user.id)
        .in("status", ["confirmed"])
        .order("booked_at", { ascending: false })
        .limit(5),
      supabase
        .from("member_subscriptions")
        .select("ends_on, plan:membership_plans(name)")
        .eq("member_id", user.id)
        .eq("status", "active")
        .gte("ends_on", now.slice(0, 10))
        .order("ends_on", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase.from("payments").select("id", { count: "exact", head: true }).eq("member_id", user.id),
      supabase.from("attendance").select("id", { count: "exact", head: true }).eq("member_id", user.id),
    ]);

    const firstErr = bookingsRes.error || subRes.error || paymentsRes.error || attendanceRes.error;
    if (firstErr) {
      dbNote = "Live data is unavailable. Confirm migrations have been applied and RLS policies allow this account.";
    } else {
      upcomingBookings = (bookingsRes.data ?? []).map((b) => {
        const raw = (b as { session?: unknown }).session;
        const session = Array.isArray(raw) ? raw[0] ?? null : (raw as { name: string; starts_at: string } | null);
        return { id: b.id as string, status: b.status as string, session };
      });
      const rawPlan = (subRes.data as { plan?: unknown } | null)?.plan;
      const plan = Array.isArray(rawPlan) ? rawPlan[0] ?? null : (rawPlan as { name: string } | null);
      activeSub = subRes.data ? { ends_on: (subRes.data as { ends_on: string }).ends_on, plan } : null;
      paymentsCount = paymentsRes.count ?? 0;
      attendanceCount = attendanceRes.count ?? 0;
    }
  }

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user.profile.full_name.split(" ")[0] || "member"}`}
        description="Your memberships, bookings and progress in one place."
        action={<Link href="/member/sessions" className={buttonStyles("primary", "md")}>Book a session</Link>}
      />

      {dbNote ? <div className="mb-6"><Card className="border-warn/30 bg-warn/8 p-4 text-sm text-warn">{dbNote}</Card></div> : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active membership" value={activeSub ? "Active" : "None"} hint={activeSub ? `${activeSub.plan?.name ?? "Plan"} · expires ${formatDate(activeSub.ends_on)}` : "Choose a plan to start booking"} tone={activeSub ? "lime" : "warn"} />
        <StatCard label="Upcoming bookings" value={upcomingBookings.length} hint="Confirmed sessions" />
        <StatCard label="Payments" value={paymentsCount} hint="Total payment records" />
        <StatCard label="Attendance" value={attendanceCount} hint="Check-ins recorded" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-semibold">Upcoming bookings</h2>
            <Link href="/member/bookings" className="text-sm text-lime hover:text-lime-dim">View all</Link>
          </div>
          {upcomingBookings.length === 0 ? (
            <div className="p-5"><EmptyState title="No upcoming bookings" description="Browse sessions and book your next workout." action={<Link href="/member/sessions" className={buttonStyles("secondary", "sm")}>Browse sessions</Link>} /></div>
          ) : (
            <ul className="divide-y divide-line">
              {upcomingBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="text-sm font-medium">{b.session?.name ?? "Session"}</p>
                    <p className="mt-0.5 text-xs text-fg-dim">{b.session?.starts_at ? formatDateTime(b.session.starts_at) : "—"}</p>
                  </div>
                  <Badge tone="lime">Confirmed</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold">Next steps</h2>
          <ul className="mt-4 space-y-3 text-sm text-fg-muted">
            <li className="flex gap-3"><span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-lime" />Pick a gym and membership plan that fits your training.</li>
            <li className="flex gap-3"><span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-lime" />Pay with M-Pesa (DEMO simulator in development) to activate access.</li>
            <li className="flex gap-3"><span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-lime" />Book sessions early — capacity is enforced in real time.</li>
            <li className="flex gap-3"><span className="mt-0.5 size-1.5 shrink-0 rounded-full bg-lime" />Track attendance and progress from your dashboard.</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/member/memberships" className={buttonStyles("secondary", "sm")}>View plans</Link>
            <Link href="/member/payments" className={buttonStyles("ghost", "sm")}>Payment history</Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
