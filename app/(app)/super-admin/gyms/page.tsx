import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { GymStatusControls } from "./gym-controls";

export default async function SuperAdminGymsPage() {
  await requireRole(["super_admin"]);
  const supabase = await getSupabase();
  let gyms: Array<{ id: string; name: string; slug: string; city: string | null; county: string | null; status: string; created_at: string }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to manage gyms.";
  else {
    const { data, error } = await supabase.from("gyms").select("id,name,slug,city,county,status,created_at").order("created_at", { ascending: false }).limit(100);
    if (error) note = "Could not load gyms.";
    else gyms = (data ?? []).map((g) => ({ id: g.id as string, name: g.name as string, slug: g.slug as string, city: g.city as string | null, county: g.county as string | null, status: g.status as string, created_at: g.created_at as string }));
  }

  const tone = (s: string) => (s === "active" ? "lime" : s === "suspended" || s === "rejected" || s === "deactivated" ? "danger" : s.includes("pending") ? "warn" : "neutral");

  return (
    <div>
      <PageHeader title="Gyms" description="Approve, suspend and deactivate gym registrations. Historical data is preserved." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {gyms.length === 0 ? (
        <EmptyState title="No gyms registered" description="New gym applications and seeded demo gyms will appear here." />
      ) : (
        <div className="flex flex-col gap-4">
          {gyms.map((g) => (
            <Card key={g.id} className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="font-medium">{g.name} <span className="ml-2 text-xs font-normal text-fg-dim">{g.slug}</span></p>
                <p className="mt-1 text-sm text-fg-muted">{[g.city, g.county].filter(Boolean).join(", ") || "Location not set"} · Registered {formatDate(g.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone={tone(g.status)}>{g.status}</Badge>
                <GymStatusControls gymId={g.id} status={g.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
