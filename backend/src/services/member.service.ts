import { prisma } from "../config/prisma";
import { bookingModel } from "../models/booking.model";
import { gymModel } from "../models/gym.model";
import { paymentModel } from "../models/payment.model";
import { subscriptionModel } from "../models/subscription.model";
import { AppError } from "../utils/app-error";

export async function getDashboard(memberId: string) {
  const [upcomingBookings, subscriptions, recentPayments, progress, gyms] = await Promise.all([
    bookingModel.listUpcomingForMember(memberId),
    subscriptionModel.listActiveForMember(memberId),
    paymentModel.listRecentForMember(memberId),
    prisma.fitnessProgress.findMany({
      where: { memberId },
      orderBy: { recordedOn: "desc" },
      take: 8,
      select: { recordedOn: true, weightKg: true, bodyFatPct: true, restingHr: true },
    }),
    gymModel.listMemberships(memberId),
  ]);

  return {
    upcomingBookings,
    subscriptions,
    recentPayments,
    progress,
    gyms,
    totals: {
      upcoming: upcomingBookings.length,
      activeMemberships: subscriptions.length,
    },
  };
}

export function listProgress(memberId: string) {
  return prisma.fitnessProgress.findMany({
    where: { memberId },
    orderBy: { recordedOn: "desc" },
    take: 60,
  });
}

export async function addProgress(
  memberId: string,
  input: {
    gymId: string;
    weightKg?: number;
    bodyFatPct?: number;
    restingHr?: number;
    notes?: string;
  },
) {
  const membership = await gymModel.membershipFor(input.gymId, memberId);
  if (!membership) {
    throw new AppError(403, "NOT_A_MEMBER", "You are not a member of this gym.");
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return prisma.fitnessProgress.upsert({
    where: { memberId_recordedOn: { memberId, recordedOn: today } },
    create: {
      gymId: input.gymId,
      memberId,
      recordedOn: today,
      weightKg: input.weightKg ?? null,
      bodyFatPct: input.bodyFatPct ?? null,
      restingHr: input.restingHr ?? null,
      notes: input.notes ?? null,
    },
    update: {
      weightKg: input.weightKg ?? null,
      bodyFatPct: input.bodyFatPct ?? null,
      restingHr: input.restingHr ?? null,
      notes: input.notes ?? null,
    },
  });
}
