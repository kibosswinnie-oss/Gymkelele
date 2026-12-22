import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

export type SessionRange = { from?: Date; to?: Date };

/** Data access for class sessions. */
export const sessionModel = {
  listForGym(gymId: string, range: SessionRange, memberId?: string) {
    return prisma.workoutSession.findMany({
      where: {
        gymId,
        ...(range.from || range.to
          ? { startsAt: { ...(range.from ? { gte: range.from } : {}), ...(range.to ? { lte: range.to } : {}) } }
          : { startsAt: { gte: new Date() } }),
      },
      include: {
        trainer: { select: { id: true, fullName: true } },
        branch: { select: { id: true, name: true } },
        _count: { select: { bookings: { where: { status: "confirmed" } } } },
        ...(memberId
          ? { bookings: { where: { memberId, status: "confirmed" as const }, select: { id: true } } }
          : {}),
      },
      orderBy: { startsAt: "asc" },
      take: 100,
    });
  },

  findById(id: string, db: Db = prisma) {
    return db.workoutSession.findUnique({ where: { id } });
  },

  findWithGymStatus(id: string, db: Db = prisma) {
    return db.workoutSession.findUnique({
      where: { id },
      include: { gym: { select: { status: true } } },
    });
  },

  findInGym(id: string, gymId: string) {
    return prisma.workoutSession.findFirst({ where: { id, gymId }, select: { id: true } });
  },

  create(data: Prisma.WorkoutSessionCreateInput, db: Db = prisma) {
    return db.workoutSession.create({ data });
  },

  setStatus(id: string, status: "scheduled" | "cancelled" | "completed", db: Db = prisma) {
    return db.workoutSession.update({ where: { id }, data: { status } });
  },

  countUpcoming(gymId: string) {
    return prisma.workoutSession.count({
      where: { gymId, startsAt: { gte: new Date() }, status: "scheduled" },
    });
  },

  listForGymAdmin(gymId: string, take = 60) {
    return prisma.workoutSession.findMany({
      where: { gymId },
      orderBy: { startsAt: "desc" },
      take,
      select: {
        id: true,
        name: true,
        category: true,
        startsAt: true,
        endsAt: true,
        capacity: true,
        status: true,
        trainer: { select: { fullName: true } },
        _count: { select: { bookings: { where: { status: "confirmed" } } } },
      },
    });
  },
};
