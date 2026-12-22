import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate, formatKes } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { buttonStyles } from "@/components/ui/button";
import { PurchaseForm } from "./purchase-form";

type Plan = { id: string; name: string; description: string | null; price_kes: number; duration_days: number; benefits: string[]; gym: { name: string; city: string | null } | null };
type Sub = { id: string; status: string; starts_on: string; ends_on: string; plan: { name: string } | null };

export default async function MemberMembershipsPage() {
  await requireRole(["member"]);
  const supabase = await getSupabase();
  const user = await requireRole(["member"]);

  let plans: Plan[] = [];
  let subscriptions: Sub[] = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load plans and subscriptions.";
  else {
    const [plansRes, subsRes] = await Promise.all([
      supabase
        .from("membership_plans")
        .select("id,name,description,price_kes,duration_days,benefits,gym:gyms(name,city)")
        .eq("is_active", true)
        .order("price_kes", { ascending: true })
        .limit(50),
      supabase
        .from("member_subscriptions")
        .select("id,status,starts_on,ends_on,plan:membership_plans(name)")
        .eq("member_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    if (plansRes.error || subsRes.error) note = "Could not load plans. Confirm migrations are applied.";
    else {
      plans = (plansRes.data ?? []).map((p) => {
        const rawGym = (p as { gym?: unknown }).gym;
        const gym = Array.isArray(rawGym) ? rawGym[0] ?? null : (rawGym as Plan["gym"]) ?? null;
        return { id: p.id as string, name: p.name as string, description: p.description as string | null, price_kes: Number(p.price_kes), duration_days: Number(p.duration_days), benefits: (p.benefits as string[]) ?? [], gym };
      });
      subscriptions = (subsRes.data ?? []).map((s) => {
        const rawPlan = (s as { plan?: unknown }).plan;
        const plan = Array.isArray(rawPlan) ? rawPlan[0] ?? null : (rawPlan as { name: string } | null);
        return { id: s.id as string, status: s.status as string, starts_on: s.starts_on as string, ends_on: s.ends_on as string, plan };
      });
    }
  }

  return (
    <div>
      <PageHeader title="Memberships" description="Choose a plan. Access activates only after verified payment." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}

      <h2 className="mb-4 text-base font-semibold">Your subscriptions</h2>
      <div className="mb-8">
        {subscriptions.length === 0 ? (
          <EmptyState title="No subscription yet" description="Purchase a plan below to activate gym access." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {subscriptions.map((sub) => (
              <Card key={sub.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium">{sub.plan?.name ?? "Membership"}</p>
                  <p className="mt-1 text-sm text-fg-muted">{formatDate(sub.starts_on)} → {formatDate(sub.ends_on)}</p>
                </div>
                <Badge tone={sub.status === "active" ? "lime" : "neutral"}>{sub.status}</Badge>
              </Card>
            ))}
          </div>
        )}
      </div>

      <h2 className="mb-4 text-base font-semibold">Available plans</h2>
      {plans.length === 0 && !note ? (
        <EmptyState title="No active plans" description="Gym admins haven’t published plans yet, or only pending gyms exist." action={<Link href="/gyms" className={buttonStyles("secondary", "sm")}>Browse gyms</Link>} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {plans.map((plan) => (
            <Card key={plan.id} className="flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-semibold">{plan.name}</p>
                  <p className="mt-1 text-xs text-fg-dim">{plan.gym?.name ?? "Gym"}{plan.gym?.city ? ` · ${plan.gym.city}` : ""} · {plan.duration_days} days</p>
                </div>
                <p className="text-xl font-semibold">{formatKes(plan.price_kes)}</p>
              </div>
              {plan.description ? <p className="text-sm text-fg-muted">{plan.description}</p> : null}
              {plan.benefits.length > 0 ? (
                <ul className="space-y-1.5 text-sm text-fg-muted">
                  {plan.benefits.slice(0, 4).map((b) => <li key={b} className="flex gap-2"><span className="mt-2 size-1 shrink-0 rounded-full bg-lime" />{b}</li>)}
                </ul>
              ) : null}
              <div className="mt-auto border-t border-line pt-4">
                <PurchaseForm planId={plan.id} planName={plan.name} priceKes={plan.price_kes} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
