import { useState, type FormEvent } from "react";
import { CheckCircle2, ShieldCheck, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { formatDate, formatKes } from "@/lib/format";
import type { GymSummary, Plan, SubscriptionItem } from "@/types/api";

type GymsResponse = { items: GymSummary[]; pagination: { total: number } };
type PaymentResult = { id: string; status: string; amountKes: number; receipt: string | null; isDemo: boolean };

export default function MemberMemberships() {
  const subscriptions = useApi<SubscriptionItem[]>("/member/subscriptions");
  const gyms = useApi<GymsResponse>("/gyms?pageSize=50");
  const [gymId, setGymId] = useState("");
  const plans = useApi<Plan[]>(gymId ? `/gyms/${gymId}/plans` : null);
  const [selected, setSelected] = useState<Plan | null>(null);
  const [phone, setPhone] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<PaymentResult | null>(null);

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    setPending(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await api.post<PaymentResult>("/payments", {
        planId: selected.id,
        phone,
      });
      setSuccess(result);
      subscriptions.reload();
      setSelected(null);
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "The payment did not start.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Memberships</h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Plans are set by each gym. A membership starts when a payment is confirmed.
        </p>
      </div>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold">Active and past memberships</h2>

        {subscriptions.loading ? <p className="mt-3 text-sm text-fg-dim">Loading…</p> : null}
        {!subscriptions.loading && subscriptions.data?.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">No memberships yet. Choose a plan below.</p>
        ) : null}

        <ul className="mt-3 divide-y divide-line">
          {subscriptions.data?.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="text-sm font-medium">
                  {item.plan.name} · {item.gym.name}
                </p>
                <p className="mt-0.5 text-xs text-fg-dim">
                  {formatDate(item.startsOn)} – {formatDate(item.endsOn)} ·{" "}
                  {formatKes(item.plan.priceKes)}
                </p>
              </div>
              <Badge tone={item.status === "active" ? "lime" : "neutral"}>{item.status}</Badge>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold">Buy a plan</h2>

        <div className="mt-3 max-w-sm">
          <label htmlFor="gym" className="text-xs text-fg-dim">
            Gym
          </label>
          <Select
            id="gym"
            className="mt-1"
            value={gymId}
            onChange={(event) => {
              setGymId(event.target.value);
              setSelected(null);
              setSuccess(null);
            }}
          >
            <option value="">Choose a gym…</option>
            {gyms.data?.items.map((gym) => (
              <option key={gym.id} value={gym.id}>
                {gym.name}
              </option>
            ))}
          </Select>
        </div>

        {gymId && plans.loading ? <p className="mt-3 text-sm text-fg-dim">Loading plans…</p> : null}
        {gymId && plans.data?.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">This gym has no active plans yet.</p>
        ) : null}

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {plans.data?.map((plan) => (
            <button
              key={plan.id}
              type="button"
              onClick={() => {
                setSelected(plan);
                setSuccess(null);
              }}
              className={`rounded-xl border p-4 text-left transition-colors ${
                selected?.id === plan.id
                  ? "border-lime/50 bg-lime/[0.07]"
                  : "border-line bg-surface-2 hover:border-lime/25"
              }`}
            >
              <p className="text-sm font-semibold">{plan.name}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">{formatKes(plan.priceKes)}</p>
              <p className="mt-0.5 text-xs text-fg-dim">{plan.durationDays} days</p>
              {plan.benefits.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-fg-muted">
                  {plan.benefits.slice(0, 3).map((benefit) => (
                    <li key={benefit} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 size-3 shrink-0 text-lime" aria-hidden />
                      {benefit}
                    </li>
                  ))}
                </ul>
              ) : null}
            </button>
          ))}
        </div>

        {selected ? (
          <form onSubmit={pay} className="mt-5 max-w-sm rounded-xl border border-line bg-surface-2 p-4">
            <p className="text-sm font-medium">
              Pay {formatKes(selected.priceKes)} for {selected.name}
            </p>
            <div className="mt-3">
              <Field
                label="M-Pesa number"
                htmlFor="phone"
                hint="Format 2547XXXXXXXX. Payments run in DEMO mode until Daraja is connected."
              >
                <Input
                  id="phone"
                  inputMode="tel"
                  placeholder="254712345678"
                  required
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                />
              </Field>
            </div>
            <Button type="submit" disabled={pending} className="mt-4 w-full">
              <Smartphone className="size-4" aria-hidden />
              {pending ? "Contacting provider…" : "Pay with M-Pesa"}
            </Button>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-fg-dim">
              <ShieldCheck className="size-3" aria-hidden />
              The amount comes from the plan on the server. No PIN is stored.
            </p>
          </form>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mt-4 rounded-xl border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok">
            Payment {success.status}. {formatKes(success.amountKes)} received
            {success.receipt ? ` · receipt ${success.receipt}` : ""}.
            {success.isDemo ? " This was a DEMO payment." : ""}
          </div>
        ) : null}
      </section>
    </div>
  );
}
