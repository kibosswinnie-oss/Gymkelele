import type { NextFunction, Request, Response } from "express";
import { gymModel } from "../models/gym.model";
import { AppError, forbidden, unauthorized } from "../utils/app-error";
import { verifyAccessToken } from "../utils/tokens";

export type AuthUser = {
  id: string;
  email: string;
  role: string;
};

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

function readBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

/** Reads the token when present. Never rejects. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = readBearer(req);
  if (token) {
    try {
      const payload = verifyAccessToken(token);
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
    } catch {
      // An invalid token is treated the same as no token on public routes.
    }
  }
  next();
}

/** Requires a valid access token. */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = readBearer(req);
  if (!token) {
    next(unauthorized());
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
  } catch {
    next(new AppError(401, "TOKEN_INVALID", "Your session expired. Please sign in again."));
  }
}

/** Requires a platform role (super_admin, gym_admin, trainer, member). */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(unauthorized());
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(forbidden());
      return;
    }
    next();
  };
}

export type GymAccess = { gymId: string; role: string };

/**
 * Reads the caller's role inside one gym.
 * A platform super_admin is treated as gym_admin everywhere.
 */
export async function gymAccessFor(user: AuthUser, gymId: string): Promise<GymAccess | null> {
  const membership = await gymModel.membershipFor(gymId, user.id);

  if (membership && membership.status === "active") {
    return { gymId, role: membership.role };
  }

  if (user.role === "super_admin") {
    return { gymId, role: "gym_admin" };
  }

  return null;
}

/** Requires gym staff (gym_admin or trainer) in the gym from `req.params.gymId`. */
export function requireGymStaff() {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw unauthorized();
      const gymId = String(req.params.gymId ?? req.body?.gymId ?? "");
      if (!gymId) throw new AppError(400, "GYM_REQUIRED", "A gym id is required.");

      const access = await gymAccessFor(req.user, gymId);
      if (!access || !["gym_admin", "trainer"].includes(access.role)) {
        throw forbidden("You do not manage this gym.");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

/** Requires gym_admin in the gym from `req.params.gymId`. */
export function requireGymAdmin() {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) throw unauthorized();
      const gymId = String(req.params.gymId ?? req.body?.gymId ?? "");
      if (!gymId) throw new AppError(400, "GYM_REQUIRED", "A gym id is required.");

      const access = await gymAccessFor(req.user, gymId);
      if (!access || access.role !== "gym_admin") {
        throw forbidden("Only a gym admin can do that.");
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}
