import crypto from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

export type AccessTokenPayload = {
  sub: string;
  email: string;
  role: string;
};

/** Short-lived access token. The client holds it in memory only. */
export function signAccessToken(payload: AccessTokenPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
  if (typeof decoded === "string") {
    throw new Error("Unexpected token payload.");
  }
  return decoded as AccessTokenPayload;
}

/**
 * Refresh tokens are opaque random strings stored only as a SHA-256 hash.
 * A leaked database row cannot be replayed as a cookie.
 */
export function createRefreshTokenValue(): string {
  return crypto.randomBytes(48).toString("base64url");
}

export function hashRefreshToken(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function refreshTokenExpiry(): Date {
  return new Date(Date.now() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
}

export const REFRESH_COOKIE_NAME = "gymflow_rt";

export const refreshCookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE || env.isProduction,
  sameSite: "lax" as const,
  path: "/api/auth",
  maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
};
