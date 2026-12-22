import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

/** Data access for payments. */
export const paymentModel = {
  create(
    data: {
      gymId: string;
      memberId: string;
      planId: string;
      provider: "demo" | "mpesa";
      amountKes: number;
      phone: string;
      status: "pending";
      providerReference: string;
      isDemo: boolean;
    },
    db: Db = prisma,
  ) {
    return db.payment.create({
      data,
      select: { id: true, amountKes: true, status: true, providerReference: true, isDemo: true },
    });
  },

  findById(id: string, db: Db = prisma) {
    return db.payment.findUnique({ where: { id } });
  },

  findDetailedForMember(id: string) {
    return prisma.payment.findUnique({
      where: { id },
      select: {
        id: true,
        memberId: true,
        amountKes: true,
        status: true,
        isDemo: true,
        mpesaReceipt: true,
        failureReason: true,
        createdAt: true,
        plan: { select: { name: true } },
      },
    });
  },

  listForMember(memberId: string, take = 50) {
    return prisma.payment.findMany({
      where: { memberId },
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        amountKes: true,
        currency: true,
        status: true,
        provider: true,
        isDemo: true,
        phone: true,
        mpesaReceipt: true,
        providerReference: true,
        failureReason: true,
        createdAt: true,
        gym: { select: { id: true, name: true, slug: true } },
        plan: { select: { id: true, name: true } },
      },
    });
  },

  listRecentForMember(memberId: string, take = 5) {
    return prisma.payment.findMany({
      where: { memberId },
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        amountKes: true,
        status: true,
        isDemo: true,
        createdAt: true,
        plan: { select: { name: true } },
      },
    });
  },

  listForGym(gymId: string, take = 100) {
    return prisma.payment.findMany({
      where: { gymId },
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        amountKes: true,
        status: true,
        provider: true,
        isDemo: true,
        mpesaReceipt: true,
        createdAt: true,
        member: { select: { fullName: true, email: true } },
        plan: { select: { name: true } },
      },
    });
  },

  update(id: string, data: Prisma.PaymentUpdateInput, db: Db = prisma) {
    return db.payment.update({ where: { id }, data });
  },

  monthRevenue(gymId: string, since: Date) {
    return prisma.payment.aggregate({
      where: { gymId, status: "successful", completedAt: { gte: since } },
      _sum: { amountKes: true },
    });
  },

  countPending(gymId: string) {
    return prisma.payment.count({ where: { gymId, status: "pending" } });
  },
};
