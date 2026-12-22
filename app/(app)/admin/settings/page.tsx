import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-parts";
import { GymSettingsForm } from "./settings-form";

export default async function AdminSettingsPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let gym: { id: string; name: string; description: string | null; address: string | null; city: string | null; county: string | null; phone: string | null; email: string | null; status: string } | null = null;
  let branches: Array<{ id: string; name: string; address: string | null }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const [g, b] = await Promise.all([
      supabase.from("gyms").select("id,name,description,address,city,county,phone,email,status").eq("id", gymId).maybeSingle(),
      supabase.from("gym_branches").select("id,name,address").eq("gym_id", gymId).order("name"),
    ]);
    if (g.error) note = "Could not load gym settings.";
    else if (g.data) {
      gym = { id: g.data.id as string, name: g.data.name as string, description: g.data.description as string | null, address: g.data.address as string | null, city: g.data.city as string | null, county: g.data.county as string | null, phone: g.data.phone as string | null, email: g.data.email as string | null, status: g.data.status as string };
      branches = (b.data ?? []).map((x) => ({ id: x.id as string, name: x.name as string, address: x.address as string | null }));
    }
  }

  return (
    <div>
      <PageHeader title="Gym settings" description="Profile, contact details and branches for your gym." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {!gym ? (
        <Card className="p-6 text-sm text-fg-muted">No gym record could be loaded for this account.</Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold">Profile</h2>
              <Badge tone={gym.status === "active" ? "lime" : "warn"}>{gym.status}</Badge>
            </div>
            <GymSettingsForm gym={gym} />
          </Card>
          <Card className="p-6">
            <h2 className="mb-3 text-base font-semibold">Branches</h2>
            {branches.length === 0 ? <p className="text-sm text-fg-muted">No branches recorded.</p> : (
              <ul className="space-y-3">
                {branches.map((b) => (
                  <li key={b.id} className="rounded-xl border border-line bg-surface-2/60 px-4 py-3">
                    <p className="text-sm font-medium">{b.name}</p>
                    {b.address ? <p className="mt-1 text-xs text-fg-dim">{b.address}</p> : null}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-fg-dim">Branch creation is managed alongside gym profiles. The primary “Main” branch is created automatically with the gym.</p>
          </Card>
        </div>
      )}
    </div>
  );
}
