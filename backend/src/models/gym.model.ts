import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { Db } from "./user.model";

export const publicGymSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  address: true,
  city: true,
  county: true,
  phone: true,
  email: true,
  coverUrl: true,
  logoUrl: true,
  amenities: true,
  status: true,
} satisfies Prisma.GymSelect;

/** Data access for gyms, branches and the user-to-gym link. */
export const gymModel = {
  findMany(where: Prisma.GymWhereInput, skip: number, take: number) {
    return prisma.gym.findMany({
      where,
      select: {
        ...publicGymSelect,
        plans: {
          where: { isActive: true },
          select: { id: true, name: true, priceKes: true, durationDays: true },
          orderBy: { priceKes: "asc" },
          take: 1,
        },
      },
      orderBy: { name: "asc" },
      skip,
      take,
    });
  },

  count(where: Prisma.GymWhereInput) {
    return prisma.gym.count({ where });
  },

  findBySlug(slug: string) {
    return prisma.gym.findUnique({
      where: { slug },
      select: {
        ...publicGymSelect,
        branches: { select: { id: true, name: true, address: true } },
        trainers: {
          where: { isActive: true },
          select: { id: true, fullName: true, specialization: true, bio: true, photoUrl: true },
        },
        plans: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            description: true,
            priceKes: true,
            durationDays: true,
            benefits: true,
          },
          orderBy: { priceKes: "asc" },
        },
        sessions: {
          where: { status: "scheduled", startsAt: { gte: new Date() } },
          select: {
            id: true,
            name: true,
            category: true,
            startsAt: true,
            endsAt: true,
            capacity: true,
            difficulty: true,
            room: true,
            _count: { select: { bookings: { where: { status: "confirmed" } } } },
          },
          orderBy: { startsAt: "asc" },
          take: 12,
        },
      },
    });
  },

  findById(id: string, db: Db = prisma) {
    return db.gym.findUnique({
      where: { id },
      select: { id: true, name: true, slug: true, status: true },
    });
  },

  slugTaken(slug: string, db: Db = prisma) {
    return db.gym.findUnique({ where: { slug }, select: { id: true } });
  },

  create(data: Prisma.GymCreateInput, db: Db = prisma) {
    return db.gym.create({ data, select: publicGymSelect });
  },

  update(id: string, data: Prisma.GymUpdateInput, db: Db = prisma) {
    return db.gym.update({ where: { id }, data, select: publicGymSelect });
  },

  membershipFor(gymId: string, userId: string, db: Db = prisma) {
    return db.gymMembership.findUnique({
      where: { gymId_userId: { gymId, userId } },
      select: { role: true, status: true },
    });
  },

  listMemberships(userId: string) {
    return prisma.gymMembership.findMany({
      where: { userId, status: "active" },
      select: {
        role: true,
        gym: { select: { id: true, name: true, slug: true, city: true } },
      },
    });
  },

  addMembership(
    data: { gymId: string; userId: string; role: "gym_admin" | "trainer" | "member"; status?: string },
    db: Db = prisma,
  ) {
    return db.gymMembership.create({ data });
  },

  upsertMembership(gymId: string, userId: string, db: Db = prisma) {
    return db.gymMembership.upsert({
      where: { gymId_userId: { gymId, userId } },
      update: {},
      create: { gymId, userId, role: "member", status: "active" },
    });
  },

  countMembers(gymId: string) {
    return prisma.gymMembership.count({ where: { gymId, role: "member", status: "active" } });
  },

  listMembers(gymId: string, take = 100) {
    return prisma.gymMembership.findMany({
      where: { gymId, role: "member" },
      orderBy: { joinedAt: "desc" },
      take,
      select: {
        id: true,
        status: true,
        joinedAt: true,
        user: { select: { id: true, fullName: true, email: true, phone: true } },
      },
    });
  },
};
