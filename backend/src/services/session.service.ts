import { prisma } from "../config/prisma";
import { bookingModel } from "../models/booking.model";
import { sessionModel, type SessionRange } from "../models/session.model";
import { trainerModel } from "../models/trainer.model";
import { notFound } from "../utils/app-error";

export async function listSessions(gymId: string, range: SessionRange, memberId?: string) {
  const sessions = await sessionModel.listForGym(gymId, range, memberId);

  return sessions.map((session) => {
    const booked = session._count.bookings;
    return {
      id: session.id,
      name: session.name,
      category: session.category,
      description: session.description,
      startsAt: session.startsAt,
      endsAt: session.endsAt,
      capacity: session.capacity,
      difficulty: session.difficulty,
      room: session.room,
      status: session.status,
      trainer: session.trainer,
      branch: session.branch,
      booked,
      spotsLeft: Math.max(0, session.capacity - booked),
      isFull: booked >= session.capacity,
      myBookingId: "bookings" in session ? session.bookings[0]?.id ?? null : null,
    };
  });
}

export async function createSession(
  gymId: string,
  createdBy: string,
  input: {
    name: string;
    category: string;
    description?: string;
    startsAt: Date;
    endsAt: Date;
    capacity: number;
    trainerId?: string | null;
    branchId?: string | null;
    difficulty?: string;
    room?: string;
  },
) {
  if (input.trainerId && !(await trainerModel.findInGym(input.trainerId, gymId))) {
    throw notFound("That trainer does not work at this gym.");
  }

  return sessionModel.create({
    name: input.name,
    category: input.category,
    description: input.description ?? null,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    capacity: input.capacity,
    difficulty: input.difficulty ?? "all_levels",
    room: input.room ?? null,
    gym: { connect: { id: gymId } },
    ...(createdBy ? { creator: { connect: { id: createdBy } } } : {}),
    ...(input.trainerId ? { trainer: { connect: { id: input.trainerId } } } : {}),
    ...(input.branchId ? { branch: { connect: { id: input.branchId } } } : {}),
  });
}

export async function cancelSession(gymId: string, sessionId: string) {
  const session = await sessionModel.findInGym(sessionId, gymId);
  if (!session) throw notFound("That session was not found.");

  return prisma.$transaction(async (tx) => {
    await bookingModel.cancelAllForSession(sessionId, tx);
    return sessionModel.setStatus(sessionId, "cancelled", tx);
  });
}
