import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  CreditCard,
  Dumbbell,
  ScanLine,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { formatKes } from "@/lib/pricing";

/* ------------------------------------------------------------------ */
/* Shared chrome                                                       */
/* ------------------------------------------------------------------ */

function WindowBar({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
      <div className="flex items-center gap-1.5" aria-hidden>
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
        <span className="size-2 rounded-full bg-white/15" />
      </div>
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-fg-dim">
        {label}
      </p>
      <span className="flex items-center gap-1.5 text-[10px] font-medium text-lime">
        <span className="size-1.5 rounded-full bg-lime animate-pulse-dot" />
        Live
      </span>
    </div>
  );
}

const attendance = [
  { day: "Mon", value: 62 },
  { day: "Tue", value: 78 },
  { day: "Wed", value: 54 },
  { day: "Thu", value: 88 },
  { day: "Fri", value: 72 },
  { day: "Sat", value: 96 },
  { day: "Sun", value: 41 },
];

const sessions = [
  { name: "Sunrise HIIT", time: "06:00", trainer: "Amina K.", booked: 18, capacity: 20 },
  { name: "Strength Foundations", time: "07:15", trainer: "Brian O.", booked: 12, capacity: 12 },
  { name: "Vinyasa Flow", time: "18:30", trainer: "Njeri M.", booked: 9, capacity: 16 },
];

/* ------------------------------------------------------------------ */
/* Hero dashboard                                                      */
/* ------------------------------------------------------------------ */

export function HeroDashboard() {
  return (
    <div className="relative">
      <div
        className="absolute -inset-6 rounded-[2.5rem] bg-lime/10 blur-3xl"
        aria-hidden
      />
      <div className="relative overflow-hidden rounded-[1.4rem] border border-white/10 bg-[#0d100d]/95 shadow-[0_50px_100px_-40px_rgba(0,0,0,0.95)] backdrop-blur-xl">
        <WindowBar label="IronHouse · Kilimani" />

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-fg-dim">
                Today
              </p>
              <p className="mt-1 text-lg font-semibold">Good morning, Wanjiku</p>
            </div>
            <Badge tone="lime" className="hidden sm:inline-flex">
              <CalendarDays className="size-3" aria-hidden />
              3 classes
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "Active members", value: "420", icon: Users },
              { label: "Check-ins", value: "126", icon: ScanLine },
              { label: "Revenue (MTD)", value: formatKes(284500), icon: TrendingUp },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/8 bg-white/[0.035] p-3"
              >
                <stat.icon className="size-3.5 text-lime/80" aria-hidden />
                <p className="mt-2 truncate text-[11px] font-semibold tabular-nums sm:text-[13px]">
                  {stat.value}
                </p>
                <p className="mt-0.5 truncate text-[10px] text-fg-dim">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-fg-muted">
                Weekly attendance
              </p>
              <span className="flex items-center gap-1 text-[10px] font-medium text-lime">
                <ArrowUpRight className="size-3" aria-hidden />
                12% vs last week
              </span>
            </div>
            <div className="mt-4 flex h-24 items-end gap-2" aria-hidden>
              {attendance.map((bar, index) => (
                <div key={bar.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-20 w-full items-end rounded-md bg-white/[0.04]">
                    <div
                      className={cn(
                        "w-full rounded-md transition-all",
                        index === 5
                          ? "bg-lime shadow-[0_0_18px_-4px_rgba(201,255,77,0.8)]"
                          : "bg-lime/25",
                      )}
                      style={{ height: `${bar.value}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-fg-dim">{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/8 bg-white/[0.02]">
            <div className="flex items-center justify-between px-4 py-3">
              <p className="text-xs font-medium text-fg-muted">Today&apos;s sessions</p>
              <span className="text-[10px] text-fg-dim">Capacity from Postgres</span>
            </div>
            <ul className="divide-y divide-white/6 border-t border-white/6">
              {sessions.map((session) => {
                const full = session.booked >= session.capacity;
                const pct = Math.round((session.booked / session.capacity) * 100);
                return (
                  <li
                    key={session.name}
                    className="flex items-center gap-3 px-4 py-2.5"
                  >
                    <span className="w-10 shrink-0 text-[10px] tabular-nums text-fg-dim">
                      {session.time}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12px] font-medium">
                        {session.name}
                      </p>
                      <p className="truncate text-[10px] text-fg-dim">
                        {session.trainer}
                      </p>
                    </div>
                    <div className="hidden w-16 sm:block">
                      <div className="h-1 overflow-hidden rounded-full bg-white/8">
                        <div
                          className="h-full rounded-full bg-lime"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <span
                      className={cn(
                        "shrink-0 text-[10px] tabular-nums",
                        full ? "text-danger" : "text-fg-muted",
                      )}
                    >
                      {session.booked}/{session.capacity}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3">
            <p className="text-[10.5px] leading-snug text-fg-dim">
              Capacity is enforced inside Postgres.
            </p>
            <span className="shrink-0 rounded-full bg-lime px-3 py-1.5 text-[11px] font-semibold text-lime-ink">
              Book spot
            </span>
          </div>
        </div>
      </div>

      {/* Floating chips, straddling the card's bottom edge */}
      <div
        className="animate-float absolute -bottom-20 left-5 hidden w-[196px] rounded-xl border border-lime/25 bg-[#0f130f]/95 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] backdrop-blur-md sm:block"
        style={{ animationDelay: "1.2s" }}
      >
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-lime/15 text-lime">
            <CheckCircle2 className="size-3.5" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-fg-dim">
              M-Pesa received
            </p>
            <p className="text-xs font-semibold tabular-nums">{formatKes(3500)}</p>
          </div>
        </div>
        <p className="mt-2 text-[9px] leading-snug text-fg-dim">
          Monthly Standard · QGH7•••2K
        </p>
      </div>

      <div
        className="animate-float absolute -bottom-20 right-5 hidden w-[172px] rounded-xl border border-white/12 bg-[#0f130f]/95 p-3 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)] backdrop-blur-md sm:block"
        style={{ animationDelay: "0.6s" }}
      >
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-info/15 text-info">
            <ScanLine className="size-3.5" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-fg-dim">
              Check-in
            </p>
            <p className="text-xs font-semibold">Kevin M. · 06:02</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Analytics showcase                                                  */
/* ------------------------------------------------------------------ */

export function AnalyticsPanel() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d100d]/90 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.95)]">
      <WindowBar label="Gym analytics" />
      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Monthly revenue", value: formatKes(284500), delta: "+18%" },
            { label: "Active memberships", value: "312", delta: "+24" },
            { label: "Class fill rate", value: "87%", delta: "+6%" },
            { label: "Retention", value: "91%", delta: "+3%" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/8 bg-white/[0.03] p-3.5"
            >
              <p className="text-[10px] uppercase tracking-[0.14em] text-fg-dim">
                {item.label}
              </p>
              <p className="mt-1.5 text-lg font-semibold tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 flex items-center gap-1 text-[10px] font-medium text-lime">
                <ArrowUpRight className="size-3" aria-hidden />
                {item.delta}
                <span className="font-normal text-fg-dim">this month</span>
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-white/8 bg-white/[0.025] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-fg-muted">Revenue trend</p>
            <Badge tone="neutral" className="text-[10px]">
              Last 30 days
            </Badge>
          </div>
          <svg
            viewBox="0 0 300 90"
            className="mt-3 h-24 w-full"
            role="img"
            aria-label="Illustrative revenue trend line"
          >
            <defs>
              <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c9ff4d" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#c9ff4d" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0,70 C30,62 45,50 70,54 C95,58 110,34 140,36 C170,38 180,50 205,42 C230,34 250,18 300,12 L300,90 L0,90 Z"
              fill="url(#area)"
            />
            <path
              d="M0,70 C30,62 45,50 70,54 C95,58 110,34 140,36 C170,38 180,50 205,42 C230,34 250,18 300,12"
              fill="none"
              stroke="#c9ff4d"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="mt-1 flex justify-between text-[9px] text-fg-dim">
            <span>1 Nov</span>
            <span>15 Nov</span>
            <span>30 Nov</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
          <p className="text-xs font-medium text-fg-muted">Popular classes</p>
          <ul className="mt-3 space-y-2.5">
            {[
              { name: "Strength Foundations", pct: 96 },
              { name: "Sunrise HIIT", pct: 88 },
              { name: "Vinyasa Flow", pct: 61 },
            ].map((row) => (
              <li key={row.name}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-fg-muted">{row.name}</span>
                  <span className="tabular-nums text-fg-dim">{row.pct}%</span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-lime/60 to-lime"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* M-Pesa checkout                                                     */
/* ------------------------------------------------------------------ */

export function MpesaCheckout() {
  return (
    <div className="relative mx-auto w-full max-w-[320px]">
      <div
        className="absolute -inset-8 rounded-full bg-lime/12 blur-3xl"
        aria-hidden
      />
      <div className="relative rounded-[2.2rem] border border-white/12 bg-[#0c0f0c] p-2.5 shadow-[0_40px_90px_-40px_rgba(0,0,0,1)]">
        <div className="overflow-hidden rounded-[1.7rem] border border-white/8 bg-[#0f120f]">
          <div className="flex items-center justify-between px-5 pb-2 pt-3 text-[10px] text-fg-dim">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="size-1 rounded-full bg-lime" />
              Safaricom · 4G
            </span>
          </div>

          <div className="px-5 pb-5">
            <div className="flex items-center gap-2.5 border-b border-white/8 pb-4">
              <span className="grid size-9 place-items-center rounded-xl bg-lime text-lime-ink">
                <Dumbbell className="size-4.5" aria-hidden />
              </span>
              <div>
                <p className="text-[13px] font-semibold">Complete payment</p>
                <p className="text-[10px] text-fg-dim">
                  IronHouse · Monthly Standard
                </p>
              </div>
            </div>

            <div className="mt-5 text-center">
              <p className="text-[10px] uppercase tracking-[0.18em] text-fg-dim">
                Amount to pay
              </p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">
                {formatKes(3500)}
              </p>
              <p className="mt-1 text-[10px] text-fg-dim">
                30 days · starts on payment
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="rounded-xl border border-white/8 bg-white/[0.04] px-3.5 py-3">
                <p className="text-[9px] uppercase tracking-[0.16em] text-fg-dim">
                  M-Pesa number
                </p>
                <p className="mt-0.5 text-[13px] font-medium tabular-nums">
                  0712 ••• 432
                </p>
              </div>
              <div className="rounded-xl border border-lime/25 bg-lime/10 px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-[10px] font-medium text-lime">
                  <CreditCard className="size-3" aria-hidden />
                  STK Push sent to your phone
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-fg-muted">
                  Enter your M-Pesa PIN on the prompt to activate the
                  membership. Do not share your PIN with anyone.
                </p>
              </div>
              <div className="rounded-xl border border-dashed border-white/10 px-3.5 py-2.5 text-center">
                <p className="text-[9px] uppercase tracking-[0.16em] text-fg-dim">
                  Receipt
                </p>
                <p className="mt-0.5 text-[11px] tabular-nums text-fg-muted">
                  DEMO-7F3K2A · demo simulator
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="animate-float absolute -right-5 -top-4 hidden rounded-xl border border-white/10 bg-[#12160f]/95 px-3 py-2 shadow-lg backdrop-blur sm:block">
        <p className="text-[9px] uppercase tracking-[0.16em] text-fg-dim">
          Callback
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-lime">
          <ArrowDownLeft className="size-3" aria-hidden />
          Verified · 200 OK
        </p>
      </div>
    </div>
  );
}
