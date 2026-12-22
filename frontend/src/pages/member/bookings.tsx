import { useState } from "react";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { Badge } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/form";
import { api, ApiError } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { formatTimeRange } from "@/lib/format";
import type { BookingItem, GymSummary, SessionItem } from "@/types/api";

type GymsResponse = { items: GymSummary[]; pagination: { total: number } };

export default function MemberBookings() {
  const bookings = useApi<BookingItem[]>("/member/bookings");
  const gyms = useApi<GymsResponse>("/gyms?pageSize=50");
  const [gymId, setGymId] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const sessions = useApi<SessionItem[]>(gymId ? `/gyms/${gymId}/sessions` : null);

  async function run(id: string, action: () => Promise<unknown>, success: string) {
    setBusyId(id);
    setError(null);
    setMessage(null);
    try {
      await action();
      setMessage(success);
      bookings.reload();
      sessions.reload();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "That action did not work.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Bookings</h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Book a class, join a waitlist or cancel a booking. Capacity is checked on the server.
        </p>
      </div>

      {message ? (
        <div className="rounded-xl border border-ok/30 bg-ok/10 px-4 py-3 text-sm text-ok">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      ) : null}

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold">Find a class</h2>
        <div className="mt-3 max-w-sm">
          <label htmlFor="gym" className="text-xs text-fg-dim">
            Gym
          </label>
          <Select
            id="gym"
            className="mt-1"
            value={gymId}
            onChange={(event) => setGymId(event.target.value)}
          >
            <option value="">Choose a gym…</option>
            {gyms.data?.items.map((gym) => (
              <option key={gym.id} value={gym.id}>
                {gym.name}
                {gym.city ? ` · ${gym.city}` : ""}
              </option>
            ))}
          </Select>
        </div>

        {gyms.loading ? <p className="mt-3 text-sm text-fg-dim">Loading gyms…</p> : null}
        {!gyms.loading && gyms.data?.items.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">
            No active gyms yet. An admin must activate a gym first.
          </p>
        ) : null}

        {gymId ? (
          <div className="mt-5">
            {sessions.loading ? <p className="text-sm text-fg-dim">Loading sessions…</p> : null}
            {sessions.data && sessions.data.length === 0 ? (
              <p className="text-sm text-fg-muted">No upcoming sessions at this gym.</p>
            ) : null}

            <ul className="grid gap-3 md:grid-cols-2">
              {sessions.data?.map((session) => {
                const busy = busyId === session.id;
                return (
                  <li key={session.id} className="rounded-xl border border-line bg-surface-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{session.name}</p>
                        <p className="mt-0.5 text-xs text-fg-dim">{session.category}</p>
                      </div>
                      <Badge tone={session.isFull ? "danger" : "lime"}>
                        {session.isFull ? "Full" : `${session.spotsLeft} left`}
                      </Badge>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs text-fg-muted">
                      <li className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5" aria-hidden />
                        {formatTimeRange(session.startsAt, session.endsAt)}
                      </li>
                      {session.trainer ? (
                        <li className="flex items-center gap-1.5">
                          <Users className="size-3.5" aria-hidden />
                          {session.trainer.fullName}
                        </li>
                      ) : null}
                      {session.room ? (
                        <li className="flex items-center gap-1.5">
                          <MapPin className="size-3.5" aria-hidden />
                          {session.room}
                        </li>
                      ) : null}
                      <li className="flex items-center gap-1.5">
                        <Clock className="size-3.5" aria-hidden />
                        {session.booked} of {session.capacity} booked
                      </li>
                    </ul>

                    <div className="mt-3">
                      {session.myBookingId ? (
                        <Button
                          variant="danger"
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            run(
                              session.id,
                              () => api.delete(`/member/bookings/${session.myBookingId}`),
                              "Booking cancelled.",
                            )
                          }
                        >
                          {busy ? "Working…" : "Cancel booking"}
                        </Button>
                      ) : session.isFull ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            run(
                              session.id,
                              () => api.post(`/member/waitlist/${session.id}`),
                              "You joined the waitlist.",
                            )
                          }
                        >
                          {busy ? "Working…" : "Join waitlist"}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          disabled={busy}
                          onClick={() =>
                            run(
                              session.id,
                              () =>
                                api.post("/member/bookings", {
                                  sessionId: session.id,
                                }),
                              "Class booked.",
                            )
                          }
                        >
                          {busy ? "Working…" : "Book spot"}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold">My bookings</h2>

        {bookings.loading ? <p className="mt-3 text-sm text-fg-dim">Loading…</p> : null}
        {!bookings.loading && bookings.data?.length === 0 ? (
          <p className="mt-3 text-sm text-fg-muted">You have no bookings yet.</p>
        ) : null}

        <ul className="mt-3 divide-y divide-line">
          {bookings.data?.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium">{booking.session.name}</p>
                <p className="mt-0.5 text-xs text-fg-dim">
                  {formatTimeRange(booking.session.startsAt, booking.session.endsAt)} ·{" "}
                  {booking.session.gym.name}
                </p>
              </div>
              <Badge
                tone={
                  booking.status === "confirmed"
                    ? "lime"
                    : booking.status === "attended"
                      ? "info"
                      : "neutral"
                }
              >
                {booking.status}
              </Badge>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
