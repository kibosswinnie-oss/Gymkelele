import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

/** Data access for member subscriptions. */
export const subscriptionModel = {
  findActiveForMemberGym(memberId: string, gymId: string, db: Db = prisma) {
    return db.memberSubscription.findFirst({
      where: { memberId, gymId, status: "active", endsOn: { gte: new Date() } },
      select: { id: true },
    });
  },

  create(
    data: {
      gymId: string;
      memberId: string;
      planId: string;
      status: "active" | "pending";
      startsOn: Date;
      endsOn: Date;
    },
    db: Db = prisma,
  ) {
    return db.memberSubscription.create({ data, select: { id: true } });
  },

  listForMember(memberId: string, take = 30) {
    return prisma.memberSubscription.findMany({
      where: { memberId },
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        status: true,
        startsOn: true,
        endsOn: true,
        plan: { select: { id: true, name: true, priceKes: true, durationDays: true } },
        gym: { select: { id: true, name: true, slug: true } },
      },
    });
  },

  listActiveForMember(memberId: string) {
    return prisma.memberSubscription.findMany({
      where: { memberId, status: "active", endsOn: { gte: new Date() } },
      orderBy: { endsOn: "desc" },
      select: {
        id: true,
        startsOn: true,
        endsOn: true,
        plan: { select: { name: true, priceKes: true, durationDays: true } },
        gym: { select: { id: true, name: true, slug: true } },
      },
    });
  },

  countActiveForGym(gymId: string) {
    return prisma.memberSubscription.count({
      where: { gymId, status: "active", endsOn: { gte: new Date() } },
    });
  },
};
