import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

export const planSelect = {
  id: true,
  name: true,
  description: true,
  priceKes: true,
  durationDays: true,
  benefits: true,
  isActive: true,
} satisfies Prisma.MembershipPlanSelect;

/** Data access for membership plans. */
export const planModel = {
  findMany(gymId: string, includeInactive: boolean) {
    return prisma.membershipPlan.findMany({
      where: { gymId, ...(includeInactive ? {} : { isActive: true }) },
      orderBy: { priceKes: "asc" },
      select: planSelect,
    });
  },

  findById(id: string, db: Db = prisma) {
    return db.membershipPlan.findUnique({ where: { id } });
  },

  findForPayment(id: string) {
    return prisma.membershipPlan.findUnique({
      where: { id },
      include: { gym: { select: { id: true, name: true, status: true } } },
    });
  },

  findInGym(planId: string, gymId: string) {
    return prisma.membershipPlan.findFirst({ where: { id: planId, gymId }, select: { id: true } });
  },

  create(gymId: string, data: Omit<Prisma.MembershipPlanCreateInput, "gym">) {
    return prisma.membershipPlan.create({
      data: { ...data, gym: { connect: { id: gymId } } },
      select: planSelect,
    });
  },

  update(id: string, data: Prisma.MembershipPlanUpdateInput) {
    return prisma.membershipPlan.update({ where: { id }, data, select: planSelect });
  },
};
