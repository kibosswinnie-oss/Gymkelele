import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

/** Data access for session bookings and waitlists. */
export const bookingModel = {
  findLive(sessionId: string, memberId: string, db: Db = prisma) {
    return db.sessionBooking.findFirst({
      where: { sessionId, memberId, status: { in: ["confirmed", "attended"] } },
      select: { id: true },
    });
  },

  findOverlap(memberId: string, startsAt: Date, endsAt: Date, db: Db = prisma) {
    return db.sessionBooking.findFirst({
      where: {
        memberId,
        status: "confirmed",
        session: { startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
      },
      select: { id: true },
    });
  },

  countForSession(sessionId: string, db: Db = prisma) {
    return db.sessionBooking.count({
      where: { sessionId, status: { in: ["confirmed", "attended"] } },
    });
  },

  create(
    data: { gymId: string; sessionId: string; memberId: string; status?: "confirmed" },
    db: Db = prisma,
  ) {
    return db.sessionBooking.create({
      data,
      select: { id: true, sessionId: true, status: true, bookedAt: true },
    });
  },

  findById(id: string, db: Db = prisma) {
    return db.sessionBooking.findUnique({
      where: { id },
      include: { session: { select: { id: true, startsAt: true } } },
    });
  },

  cancel(id: string, db: Db = prisma) {
    return db.sessionBooking.update({
      where: { id },
      data: { status: "cancelled", cancelledAt: new Date() },
    });
  },

  cancelAllForSession(sessionId: string, db: Db = prisma) {
    return db.sessionBooking.updateMany({
      where: { sessionId, status: "confirmed" },
      data: { status: "cancelled", cancelledAt: new Date() },
    });
  },

  listForMember(memberId: string, take = 50) {
    return prisma.sessionBooking.findMany({
      where: { memberId },
      orderBy: { bookedAt: "desc" },
      take,
      select: {
        id: true,
        status: true,
        bookedAt: true,
        session: {
          select: {
            id: true,
            name: true,
            category: true,
            startsAt: true,
            endsAt: true,
            room: true,
            gym: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
  },

  listUpcomingForMember(memberId: string, take = 5) {
    return prisma.sessionBooking.findMany({
      where: { memberId, status: "confirmed", session: { startsAt: { gte: new Date() } } },
      orderBy: { session: { startsAt: "asc" } },
      take,
      select: {
        id: true,
        session: {
          select: {
            id: true,
            name: true,
            category: true,
            startsAt: true,
            endsAt: true,
            room: true,
            gym: { select: { name: true, slug: true } },
          },
        },
      },
    });
  },

  nextWaiting(sessionId: string, db: Db = prisma) {
    return db.sessionWaitlist.findFirst({
      where: { sessionId, status: "waiting" },
      orderBy: { createdAt: "asc" },
    });
  },

  findWaiting(sessionId: string, memberId: string, db: Db = prisma) {
    return db.sessionWaitlist.findFirst({
      where: { sessionId, memberId, status: "waiting" },
      select: { id: true },
    });
  },

  addToWaitlist(
    data: { gymId: string; sessionId: string; memberId: string },
    db: Db = prisma,
  ) {
    return db.sessionWaitlist.create({
      data,
      select: { id: true, status: true },
    });
  },

  promoteWaitlist(id: string, db: Db = prisma) {
    return db.sessionWaitlist.update({
      where: { id },
      data: { status: "promoted", promotedAt: new Date() },
    });
  },
};
