import { prisma } from "../config/prisma";
import { bookingModel } from "../models/booking.model";
import { sessionModel } from "../models/session.model";
import { subscriptionModel } from "../models/subscription.model";
import { AppError, notFound } from "../utils/app-error";

/**
 * Booking rules live here, not in the UI:
 *  - the gym must be active and the session bookable
 *  - the member needs a paid, unexpired subscription
 *  - no duplicate live booking and no overlapping session
 *  - capacity is counted inside the transaction, so two members cannot take
 *    the last spot at the same time
 */
export async function bookSession(memberId: string, sessionId: string) {
  return prisma.$transaction(
    async (tx) => {
      const session = await sessionModel.findWithGymStatus(sessionId, tx);

      if (!session) throw notFound("Session not found.");
      if (session.gym.status !== "active") {
        throw new AppError(409, "GYM_INACTIVE", "This gym is not accepting bookings right now.");
      }
      if (session.status !== "scheduled") {
        throw new AppError(409, "SESSION_NOT_BOOKABLE", "This session is not open for booking.");
      }
      if (session.startsAt <= new Date()) {
        throw new AppError(409, "SESSION_STARTED", "This session has already started.");
      }

      const subscription = await subscriptionModel.findActiveForMemberGym(
        memberId,
        session.gymId,
        tx,
      );
      if (!subscription) {
        throw new AppError(
          403,
          "MEMBERSHIP_INACTIVE",
          "An active paid membership is required to book this session.",
        );
      }

      if (await bookingModel.findLive(sessionId, memberId, tx)) {
        throw new AppError(409, "ALREADY_BOOKED", "You already have a booking for this session.");
      }

      if (await bookingModel.findOverlap(memberId, session.startsAt, session.endsAt, tx)) {
        throw new AppError(
          409,
          "BOOKING_OVERLAP",
          "This session overlaps with another booking you already have.",
        );
      }

      const booked = await bookingModel.countForSession(sessionId, tx);
      if (booked >= session.capacity) {
        throw new AppError(409, "SESSION_FULL", "This session is full. You can join the waitlist.");
      }

      return bookingModel.create(
        { gymId: session.gymId, sessionId, memberId, status: "confirmed" },
        tx,
      );
    },
    { isolationLevel: "RepeatableRead" },
  );
}

export async function cancelBooking(memberId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await bookingModel.findById(bookingId, tx);

    if (!booking || booking.memberId !== memberId) throw notFound("Booking not found.");
    if (booking.status !== "confirmed") {
      throw new AppError(409, "BOOKING_NOT_CANCELLABLE", "This booking can no longer be cancelled.");
    }
    if (booking.session.startsAt <= new Date()) {
      throw new AppError(409, "BOOKING_NOT_CANCELLABLE", "This session has already started.");
    }

    const cancelled = await bookingModel.cancel(bookingId, tx);

    // Give the free spot to the first person on the waitlist.
    const next = await bookingModel.nextWaiting(booking.sessionId, tx);

    if (next) {
      await bookingModel.create(
        {
          gymId: booking.gymId,
          sessionId: booking.sessionId,
          memberId: next.memberId,
          status: "confirmed",
        },
        tx,
      );
      await bookingModel.promoteWaitlist(next.id, tx);
    }

    return cancelled;
  });
}

export async function joinWaitlist(memberId: string, sessionId: string) {
  return prisma.$transaction(async (tx) => {
    const session = await sessionModel.findById(sessionId, tx);
    if (!session) throw notFound("Session not found.");

    const booked = await bookingModel.countForSession(sessionId, tx);
    if (booked < session.capacity) {
      throw new AppError(409, "SESSION_NOT_FULL", "A spot is open. Book it instead.");
    }

    if (await bookingModel.findWaiting(sessionId, memberId, tx)) {
      throw new AppError(409, "ALREADY_WAITLISTED", "You are already on the waitlist.");
    }

    return bookingModel.addToWaitlist({ gymId: session.gymId, sessionId, memberId }, tx);
  });
}

export function listMyBookings(memberId: string) {
  return bookingModel.listForMember(memberId);
}
