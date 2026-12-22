import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";

export default async function TrainerProfilePage() {
  const user = await requireRole(["trainer"]);
  const supabase = await getSupabase();
  let trainer: { full_name: string; specialization: string | null; bio: string | null; email: string | null; phone: string | null; is_active: boolean; gym: { name: string } | null } | null = null;
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load your trainer profile.";
  else {
    const { data, error } = await supabase
      .from("trainers")
      .select("full_name,specialization,bio,email,phone,is_active,gym:gyms(name)")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) note = "Could not load trainer profile.";
    else if (data) {
      const rawGym = (data as { gym?: unknown }).gym;
      const gym = Array.isArray(rawGym) ? rawGym[0] ?? null : (rawGym as { name: string } | null);
      trainer = {
        full_name: data.full_name as string,
        specialization: data.specialization as string | null,
        bio: data.bio as string | null,
        email: data.email as string | null,
        phone: data.phone as string | null,
        is_active: Boolean(data.is_active),
        gym,
      };
    } else {
      note = "No trainer profile linked to this account yet.";
    }
  }

  return (
    <div>
      <PageHeader title="Trainer profile" description="Your professional profile as seen within your gym." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {!trainer ? (
        <EmptyState title="Profile not linked" description="Ask a gym administrator to create or link your trainer profile. Workout routine authoring UI will attach here once profiles are linked." />
      ) : (
        <Card className="max-w-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold">{trainer.full_name}</h2>
              <p className="mt-1 text-sm text-fg-muted">{trainer.specialization ?? "General fitness"}{trainer.gym ? ` · ${trainer.gym.name}` : ""}</p>
            </div>
            <Badge tone={trainer.is_active ? "lime" : "neutral"}>{trainer.is_active ? "Active" : "Inactive"}</Badge>
          </div>
          {trainer.bio ? <p className="mt-4 text-sm leading-relaxed text-fg-muted">{trainer.bio}</p> : null}
          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex gap-3"><dt className="w-20 text-fg-dim">Email</dt><dd>{trainer.email ?? "—"}</dd></div>
            <div className="flex gap-3"><dt className="w-20 text-fg-dim">Phone</dt><dd>{trainer.phone ?? "—"}</dd></div>
          </dl>
          <p className="mt-5 text-xs text-fg-dim">Signed in as {user.profile.email}. Availability and routine editing are managed with your gym admin in this phase; profile fields remain editable by your admin.</p>
        </Card>
      )}
    </div>
  );
}
