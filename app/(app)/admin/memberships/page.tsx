import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatKes } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { CreatePlanForm } from "./create-plan-form";

export default async function AdminMembershipsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let plans: Array<{ id: string; name: string; price_kes: number; duration_days: number; is_active: boolean; benefits: string[] }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const { data, error } = await supabase
      .from("membership_plans")
      .select("id,name,price_kes,duration_days,is_active,benefits")
      .eq("gym_id", gymId)
      .order("price_kes", { ascending: true });
    if (error) note = "Could not load plans.";
    else plans = (data ?? []).map((p) => ({ id: p.id as string, name: p.name as string, price_kes: Number(p.price_kes), duration_days: Number(p.duration_days), is_active: Boolean(p.is_active), benefits: (p.benefits as string[]) ?? [] }));
  }

  return (
    <div>
      <PageHeader title="Membership plans" description="Create weekly, monthly, quarterly, annual and custom-duration plans priced in KES." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold">New plan</h2>
          <CreatePlanForm />
        </Card>
        <div>
          <h2 className="mb-3 text-base font-semibold">Your plans</h2>
          {plans.length === 0 ? (
            <EmptyState title="No plans yet" description="Create your first plan using the form. Members will see active plans immediately." />
          ) : (
            <div className="flex flex-col gap-3">
              {plans.map((p) => (
                <Card key={p.id} className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="mt-1 text-sm text-fg-muted">{formatKes(p.price_kes)} · {p.duration_days} days</p>
                    {p.benefits.length ? <p className="mt-1 text-xs text-fg-dim">{p.benefits.join(" · ")}</p> : null}
                  </div>
                  <Badge tone={p.is_active ? "lime" : "neutral"}>{p.is_active ? "Active" : "Inactive"}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
