import type { CookieOptions, Request, Response } from "express";
import * as authService from "../services/auth.service";
import type { IssuedSession } from "../services/auth.service";
import { REFRESH_COOKIE_NAME, refreshCookieOptions } from "../utils/tokens";
import { unauthorized } from "../utils/app-error";

function setRefreshCookie(res: Response, session: IssuedSession): void {
  res.cookie(REFRESH_COOKIE_NAME, session.refreshToken, refreshCookieOptions as CookieOptions);
}

function clearRefreshCookie(res: Response): void {
  const { maxAge: _maxAge, ...options } = refreshCookieOptions;
  res.clearCookie(REFRESH_COOKIE_NAME, options as CookieOptions);
}

function readRefreshCookie(req: Request): string | undefined {
  const cookies = req.cookies as Record<string, string | undefined> | undefined;
  return cookies?.[REFRESH_COOKIE_NAME];
}

export async function register(req: Request, res: Response) {
  const session = await authService.register(req.body);
  setRefreshCookie(res, session);
  res.status(201).json({
    data: { user: session.user, accessToken: session.accessToken },
  });
}

export async function login(req: Request, res: Response) {
  const session = await authService.login(req.body);
  setRefreshCookie(res, session);
  res.json({ data: { user: session.user, accessToken: session.accessToken } });
}

export async function refresh(req: Request, res: Response) {
  const token = readRefreshCookie(req);
  if (!token) throw unauthorized("No session to refresh.");

  const session = await authService.refresh(token);
  setRefreshCookie(res, session);
  res.json({ data: { user: session.user, accessToken: session.accessToken } });
}

export async function logout(req: Request, res: Response) {
  await authService.logout(readRefreshCookie(req));
  clearRefreshCookie(res);
  res.status(204).send();
}

export async function me(req: Request, res: Response) {
  const user = await authService.me(req.user!.id);
  res.json({ data: user });
}

export async function updateProfile(req: Request, res: Response) {
  const user = await authService.updateProfile(req.user!.id, req.body);
  res.json({ data: user });
}

export async function changePassword(req: Request, res: Response) {
  await authService.changePassword(req.user!.id, req.body);
  clearRefreshCookie(res);
  res.json({ data: { message: "Password updated. Sign in again." } });
}
