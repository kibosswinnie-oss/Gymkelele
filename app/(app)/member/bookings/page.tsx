import { requireRole } from "@/lib/auth";
import { getSupabase } from "@/lib/data";
import { formatDateTime } from "@/lib/format";
import { Badge, Card } from "@/components/ui/card";
import { EmptyState, PageHeader } from "@/components/app/page-parts";
import { CancelBookingButton } from "./booking-actions";

export default async function MemberBookingsPage() {
  const user = await requireRole(["member"]);
  const supabase = await getSupabase();
  let bookings: Array<{ id: string; status: string; booked_at: string; session_id: string; session: { name: string; starts_at: string; ends_at: string } | null }> = [];
  let waitlists: Array<{ id: string; status: string; created_at: string; session: { name: string; starts_at: string } | null }> = [];
  let note: string | null = null;

  if (!supabase) note = "Connect Supabase to load bookings.";
  else {
    const [b, w] = await Promise.all([
      supabase
        .from("session_bookings")
        .select("id,status,booked_at,session_id,session:workout_sessions(name,starts_at,ends_at)")
        .eq("member_id", user.id)
        .order("booked_at", { ascending: false })
        .limit(50),
      supabase
        .from("session_waitlists")
        .select("id,status,created_at,session:workout_sessions(name,starts_at)")
        .eq("member_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);
    if (b.error || w.error) note = "Could not load bookings. Confirm migrations and RLS.";
    else {
      bookings = (b.data ?? []).map((x) => {
        const raw = (x as { session?: unknown }).session;
        const session = Array.isArray(raw) ? raw[0] ?? null : (raw as { name: string; starts_at: string; ends_at: string } | null);
        return { id: x.id as string, status: x.status as string, booked_at: x.booked_at as string, session_id: x.session_id as string, session };
      });
      waitlists = (w.data ?? []).map((x) => {
        const raw = (x as { session?: unknown }).session;
        const session = Array.isArray(raw) ? raw[0] ?? null : (raw as { name: string; starts_at: string } | null);
        return { id: x.id as string, status: x.status as string, created_at: x.created_at as string, session };
      });
    }
  }

  return (
    <div>
      <PageHeader title="My bookings" description="Upcoming and past bookings. Cancellations free your spot for the next member." />
      {note ? <Card className="mb-6 border-warn/30 bg-warn/8 p-4 text-sm text-warn">{note}</Card> : null}
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div>
          {bookings.length === 0 ? (
            <EmptyState title="No bookings yet" description="Book a session from the Sessions page." />
          ) : (
            <div className="flex flex-col gap-4">
              {bookings.map((booking) => {
                const upcoming = booking.status === "confirmed" && booking.session?.starts_at && new Date(booking.session.starts_at) > new Date();
                return (
                  <Card key={booking.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium">{booking.session?.name ?? "Session"}</p>
                      <p className="mt-1 text-sm text-fg-muted">{booking.session?.starts_at ? formatDateTime(booking.session.starts_at) : "Time pending"}</p>
                      <p className="mt-1 text-xs text-fg-dim">Booked {formatDateTime(booking.booked_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={booking.status === "confirmed" ? "lime" : booking.status === "cancelled" ? "neutral" : "info"}>{booking.status}</Badge>
                      {upcoming ? <CancelBookingButton bookingId={booking.id} /> : null}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
        <div>
          <h2 className="mb-4 text-base font-semibold">Waiting list</h2>
          {waitlists.length === 0 ? (
            <Card className="p-5 text-sm text-fg-muted">You are not on any waiting list.</Card>
          ) : (
            <div className="flex flex-col gap-3">
              {waitlists.map((w) => (
                <Card key={w.id} className="p-4">
                  <p className="text-sm font-medium">{w.session?.name ?? "Session"}</p>
                  <p className="mt-1 text-xs text-fg-dim">{w.session?.starts_at ? formatDateTime(w.session.starts_at) : "—"}</p>
                  <Badge tone="warn" className="mt-2">{w.status}</Badge>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
