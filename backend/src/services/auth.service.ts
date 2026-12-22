import { prisma } from "../config/prisma";
import { userModel, type SessionUserRow } from "../models/user.model";
import { conflict, notFound, unauthorized } from "../utils/app-error";
import { fakePasswordCheck, hashPassword, verifyPassword } from "../utils/password";
import {
  createRefreshTokenValue,
  hashRefreshToken,
  refreshTokenExpiry,
  signAccessToken,
} from "../utils/tokens";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
  UpdateProfileInput,
} from "../validators/auth";

export type SessionUser = SessionUserRow;

export type IssuedSession = {
  user: SessionUser;
  accessToken: string;
  refreshToken: string;
};

async function issueSession(user: SessionUser): Promise<IssuedSession> {
  const refreshToken = createRefreshTokenValue();

  await userModel.storeRefreshToken({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshTokenExpiry(),
  });

  return {
    user,
    accessToken: signAccessToken({ sub: user.id, email: user.email, role: user.role }),
    refreshToken,
  };
}

export async function register(input: RegisterInput): Promise<IssuedSession> {
  const existing = await userModel.findByEmail(input.email);

  if (existing) {
    throw conflict("An account with this email already exists.");
  }

  // A public sign-up can only ever create a member. Roles never come from the body.
  const user = await userModel.create({
    email: input.email,
    fullName: input.fullName,
    phone: input.phone ? input.phone : null,
    passwordHash: await hashPassword(input.password),
    role: "member",
  });

  return issueSession(user);
}

export async function login(input: LoginInput): Promise<IssuedSession> {
  const account = await userModel.findByEmail(input.email);

  if (!account) {
    await fakePasswordCheck();
    throw unauthorized("Email or password is incorrect.");
  }

  const valid = await verifyPassword(input.password, account.passwordHash);
  if (!valid) {
    throw unauthorized("Email or password is incorrect.");
  }

  const { passwordHash: _hash, ...user } = account;
  return issueSession(user);
}

/** Rotates the refresh token: the old row is revoked and a new one is issued. */
export async function refresh(rawToken: string): Promise<IssuedSession> {
  const stored = await userModel.findRefreshToken(hashRefreshToken(rawToken));

  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
    throw unauthorized("Your session expired. Please sign in again.");
  }

  await userModel.revokeRefreshToken(stored.id);
  return issueSession(stored.user);
}

export async function logout(rawToken: string | undefined): Promise<void> {
  if (!rawToken) return;
  await userModel.revokeRefreshTokenByHash(hashRefreshToken(rawToken));
}

export async function me(userId: string) {
  const user = await userModel.findProfile(userId);
  if (!user) throw notFound("Account not found.");
  return user;
}

export async function updateProfile(
  userId: string,
  input: UpdateProfileInput,
): Promise<SessionUser> {
  return userModel.updateProfile(userId, {
    fullName: input.fullName,
    phone: input.phone,
  });
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const account = await userModel.findByEmail(
    (await userModel.findProfile(userId))?.email ?? "",
  );
  if (!account) throw notFound("Account not found.");

  const valid = await verifyPassword(input.currentPassword, account.passwordHash);
  if (!valid) throw unauthorized("Current password is incorrect.");

  const passwordHash = await hashPassword(input.newPassword);

  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    }),
  ]);
}
