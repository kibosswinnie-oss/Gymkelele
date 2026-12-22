import type { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";

/** Data access for trainers. */
export const trainerModel = {
  findInGym(id: string, gymId: string) {
    return prisma.trainer.findFirst({ where: { id, gymId }, select: { id: true } });
  },

  listForGym(gymId: string) {
    return prisma.trainer.findMany({
      where: { gymId },
      orderBy: { fullName: "asc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        specialization: true,
        isActive: true,
      },
    });
  },

  create(gymId: string, data: Omit<Prisma.TrainerCreateInput, "gym">) {
    return prisma.trainer.create({ data: { ...data, gym: { connect: { id: gymId } } } });
  },
};
