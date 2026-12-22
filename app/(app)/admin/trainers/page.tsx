import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";
import { CreateTrainerForm } from "./create-trainer-form";

export default async function AdminTrainersPage() {
  const user = await requireRole(["gym_admin"]);
  const supabase = await getSupabase();
  const gymId = user.memberships.find((m) => m.role === "gym_admin")?.gym_id ?? null;
  let trainers: Array<{ id: string; full_name: string; specialization: string | null; email: string | null; phone: string | null; is_active: boolean; linked: boolean }> = [];
  let note: string | null = null;

  if (!supabase || !gymId) note = "Connect Supabase and link this admin to a gym.";
  else {
    const { data, error } = await supabase.from("trainers").select("id,full_name,specialization,email,phone,is_active,user_id").eq("gym_id", gymId).order("full_name");
    if (error) note = "Could not load trainers.";
    else trainers = (data ?? []).map((t) => ({ id: t.id as string, full_name: t.full_name as string, specialization: t.specialization as string | null, email: t.email as string | null, phone: t.phone as string | null, is_active: Boolean(t.is_active), linked: Boolean(t.user_id) }));
  }

  return (
    <div>
      <PageHeader title="Trainers" description="Add trainer profiles. Link a trainer to a user account to grant the trainer workspace." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold">New trainer</h2>
          <CreateTrainerForm />
        </Card>
        <div>
          <h2 className="mb-3 text-base font-semibold">Trainer roster</h2>
          {trainers.length === 0 ? (
            <EmptyState title="No trainers yet" description="Add your first trainer profile to assign sessions." />
          ) : (
            <DataTable headers={["Name", "Specialisation", "Contact", "Status"]}>
              {trainers.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3 font-medium">{t.full_name}{t.linked ? <span className="ml-2 text-xs text-lime">Account linked</span> : <span className="ml-2 text-xs text-fg-dim">Unlinked</span>}</td>
                  <td className="px-4 py-3 text-fg-muted">{t.specialization ?? "—"}</td>
                  <td className="px-4 py-3 text-fg-muted">{t.email ?? t.phone ?? "—"}</td>
                  <td className="px-4 py-3"><Badge tone={t.is_active ? "lime" : "neutral"}>{t.is_active ? "Active" : "Inactive"}</Badge></td>
                </tr>
              ))}
            </DataTable>
          )}
        </div>
      </div>
    </div>
  );
}
