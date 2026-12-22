import { Link } from "react-router";
import { ArrowRight, CalendarDays, CreditCard, Ticket, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { buttonStyles } from "@/components/ui/button";
import { useApi } from "@/lib/use-api";
import { useAuth } from "@/lib/auth";
import { formatDateTime, formatKes } from "@/lib/format";
import type { DashboardData } from "@/types/api";

export default function MemberDashboard() {
  const { user } = useAuth();
  const { data, error, loading } = useApi<DashboardData>("/member/dashboard");

  const membership = data?.subscriptions[0];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-lime">Member area</p>
        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">
          Karibu, {user?.fullName?.split(" ")[0] ?? "member"}
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Your bookings, membership and payments in one place.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Upcoming classes",
            value: data ? String(data.totals.upcoming) : "—",
            icon: CalendarDays,
          },
          {
            label: "Active memberships",
            value: data ? String(data.totals.activeMemberships) : "—",
            icon: Ticket,
          },
          {
            label: "Lifetime payments",
            value: data ? String(data.recentPayments.length) : "—",
            icon: CreditCard,
          },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-line bg-surface p-5">
            <stat.icon className="size-4 text-lime" aria-hidden />
            <p className="mt-3 text-2xl font-semibold tabular-nums">
              {loading ? "…" : stat.value}
            </p>
            <p className="mt-1 text-xs text-fg-dim">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Next classes</h2>
            <Link to="/member/bookings" className="text-xs font-medium text-lime hover:text-lime-glow">
              View all
            </Link>
          </div>

          {loading ? <p className="mt-4 text-sm text-fg-dim">Loading…</p> : null}

          {!loading && data && data.upcomingBookings.length === 0 ? (
            <div className="mt-4 rounded-lg border border-dashed border-line-strong p-4">
              <p className="text-sm text-fg-muted">No upcoming classes yet.</p>
              <Link
                to="/member/bookings"
                className={buttonStyles("secondary", "sm", "mt-3")}
              >
                Book a class
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          ) : null}

          <ul className="mt-3 divide-y divide-line">
            {data?.upcomingBookings.map((booking) => (
              <li key={booking.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{booking.session.name}</p>
                  <p className="mt-0.5 text-xs text-fg-dim">
                    {formatDateTime(booking.session.startsAt)} · {booking.session.gym.name}
                  </p>
                </div>
                <span className="shrink-0 rounded-full border border-lime/25 bg-lime/10 px-2 py-0.5 text-[10px] font-medium text-lime">
                  {booking.session.category}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold">Current membership</h2>

          {loading ? <p className="mt-4 text-sm text-fg-dim">Loading…</p> : null}

          {!loading && !membership ? (
            <div className="mt-4 rounded-lg border border-dashed border-line-strong p-4">
              <p className="text-sm text-fg-muted">No active membership.</p>
              <Link
                to="/member/memberships"
                className={buttonStyles("primary", "sm", "mt-3")}
              >
                Choose a plan
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          ) : null}

          {membership ? (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="text-lg font-semibold">{membership.plan.name}</p>
                <Badge tone="lime">Active</Badge>
              </div>
              <p className="mt-1 text-sm text-fg-muted">{membership.gym.name}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-surface-2 px-3 py-2">
                  <dt className="text-[11px] text-fg-dim">Paid</dt>
                  <dd className="mt-0.5 font-medium tabular-nums">
                    {formatKes(membership.plan.priceKes)}
                  </dd>
                </div>
                <div className="rounded-lg bg-surface-2 px-3 py-2">
                  <dt className="text-[11px] text-fg-dim">Ends on</dt>
                  <dd className="mt-0.5 font-medium">{formatDateTime(membership.endsOn)}</dd>
                </div>
              </dl>
            </div>
          ) : null}
        </section>
      </div>

      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent payments</h2>
          <Link to="/member/payments" className="text-xs font-medium text-lime hover:text-lime-glow">
            Payment history
          </Link>
        </div>

        {data && data.recentPayments.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">No payments yet.</p>
        ) : null}

        <ul className="mt-3 divide-y divide-line">
          {data?.recentPayments.map((payment) => (
            <li key={payment.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium">
                  {payment.plan?.name ?? "Membership payment"}
                </p>
                <p className="mt-0.5 text-xs text-fg-dim">{formatDateTime(payment.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                {payment.isDemo ? <Badge tone="warn">DEMO</Badge> : null}
                <span className="text-sm font-medium tabular-nums">
                  {formatKes(payment.amountKes)}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {data && data.progress.length > 0 ? (
        <section className="rounded-xl border border-line bg-surface p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <TrendingUp className="size-4 text-lime" aria-hidden />
            Progress log
          </h2>
          <ul className="mt-3 divide-y divide-line text-sm">
            {data.progress.map((entry) => (
              <li key={entry.recordedOn} className="flex justify-between py-2.5">
                <span className="text-fg-muted">{formatDateTime(entry.recordedOn)}</span>
                <span className="tabular-nums">
                  {entry.weightKg ? `${entry.weightKg} kg` : "—"}
                  {entry.restingHr ? ` · ${entry.restingHr} bpm` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
