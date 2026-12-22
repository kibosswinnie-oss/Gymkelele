import type { Prisma, PrismaClient } from "@prisma/client";
import { prisma } from "../config/prisma";

export type Db = PrismaClient | Prisma.TransactionClient;

export const sessionUserSelect = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  avatarUrl: true,
  role: true,
} satisfies Prisma.UserSelect;

export type SessionUserRow = Prisma.UserGetPayload<{ select: typeof sessionUserSelect }>;

/** Data access for accounts and their server-side sessions. */
export const userModel = {
  findByEmail(email: string, db: Db = prisma) {
    return db.user.findUnique({ where: { email } });
  },

  findById(id: string, db: Db = prisma) {
    return db.user.findUnique({ where: { id }, select: sessionUserSelect });
  },

  findProfile(id: string, db: Db = prisma) {
    return db.user.findUnique({
      where: { id },
      select: {
        ...sessionUserSelect,
        createdAt: true,
        memberships: {
          select: {
            role: true,
            status: true,
            gym: { select: { id: true, name: true, slug: true, status: true } },
          },
        },
      },
    });
  },

  create(data: Prisma.UserCreateInput, db: Db = prisma) {
    return db.user.create({ data, select: sessionUserSelect });
  },

  updateProfile(id: string, data: { fullName: string; phone: string | null }, db: Db = prisma) {
    return db.user.update({ where: { id }, data, select: sessionUserSelect });
  },

  updatePasswordHash(id: string, passwordHash: string, db: Db = prisma) {
    return db.user.update({ where: { id }, data: { passwordHash }, select: { id: true } });
  },

  storeRefreshToken(
    data: { userId: string; tokenHash: string; expiresAt: Date },
    db: Db = prisma,
  ) {
    return db.refreshToken.create({ data });
  },

  findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: { select: sessionUserSelect } },
    });
  },

  revokeRefreshToken(id: string, db: Db = prisma) {
    return db.refreshToken.update({ where: { id }, data: { revokedAt: new Date() } });
  },

  revokeRefreshTokenByHash(tokenHash: string, db: Db = prisma) {
    return db.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },

  revokeAllRefreshTokens(userId: string, db: Db = prisma) {
    return db.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
};
