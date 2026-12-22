import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-parts";
import { ProfileForm } from "./profile-form";

export default async function MemberProfilePage() {
  const user = await requireRole(["member"]);
  const supabase = await getSupabase();
  let attendanceCount = 0;
  if (supabase) {
    const { count } = await supabase.from("attendance").select("id", { count: "exact", head: true }).eq("member_id", user.id);
    attendanceCount = count ?? 0;
  }

  return (
    <div>
      <PageHeader title="Profile" description="Your account details. Role and payment status cannot be changed here." />
      <div className="grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <Card className="p-6">
          <h2 className="mb-4 text-base font-semibold">Personal details</h2>
          <ProfileForm initialName={user.profile.full_name} initialPhone={user.profile.phone ?? ""} email={user.profile.email} />
        </Card>
        <div className="flex flex-col gap-4">
          <Card className="p-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-fg-dim">Account</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="lime">Member</Badge>
              <span className="text-sm text-fg-muted">{attendanceCount} check-ins</span>
            </div>
            <p className="mt-3 text-sm text-fg-muted">Email: <span className="text-fg">{user.profile.email}</span></p>
          </Card>
          <Card className="p-5">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-fg-dim">My gyms</p>
            {user.memberships.length === 0 ? (
              <p className="mt-3 text-sm text-fg-muted">Not linked to a gym yet. Purchase a plan to join one.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {user.memberships.map((m) => (
                  <li key={m.gym_id} className="flex items-center justify-between gap-3 text-sm">
                    <span>{m.gym?.name ?? "Gym"}</span>
                    <Badge tone="neutral">{m.role}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-fg-dim">Today is {formatDate(new Date().toISOString())} (Africa/Nairobi).</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
