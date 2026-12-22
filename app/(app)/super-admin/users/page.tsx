import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { Badge, Card } from "@/components/ui/card";
import { DataTable, EmptyState, PageHeader } from "@/components/app/page-parts";
import { formatDate } from "@/lib/format";

export default async function SuperAdminUsersPage() {
  await requireRole(["super_admin"]);
  const supabase = await getSupabase();
  let users: Array<{ id: string; full_name: string; email: string; role: string; created_at: string }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to view users.";
  else {
    const { data, error } = await supabase.from("profiles").select("id,full_name,email,role,created_at").order("created_at", { ascending: false }).limit(200);
    if (error) note = "Could not load users.";
    else users = (data ?? []).map((u) => ({ id: u.id as string, full_name: u.full_name as string, email: u.email as string, role: u.role as string, created_at: u.created_at as string }));
  }

  return (
    <div>
      <PageHeader title="Users" description="Platform accounts. Privileged roles are never self-assigned." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      {users.length === 0 ? (
        <EmptyState title="No users yet" description="Registered members and seeded demo accounts will appear here." />
      ) : (
        <DataTable headers={["Name", "Email", "Platform role", "Joined"]}>
          {users.map((u) => (
            <tr key={u.id}>
              <td className="px-4 py-3 font-medium">{u.full_name}</td>
              <td className="px-4 py-3 text-fg-muted">{u.email}</td>
              <td className="px-4 py-3"><Badge tone={u.role === "super_admin" ? "warn" : "neutral"}>{u.role}</Badge></td>
              <td className="px-4 py-3 text-fg-muted">{formatDate(u.created_at)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}
