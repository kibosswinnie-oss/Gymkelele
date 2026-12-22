import rateLimit from "express-rate-limit";
import { env } from "../config/env";

/** Limits login and register attempts per IP to slow down guessing. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.isProduction ? 20 : 200,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: {
      code: "TOO_MANY_REQUESTS",
      message: "Too many attempts. Try again in a few minutes.",
    },
  },
});

/** General API ceiling. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: env.isProduction ? 120 : 1000,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    error: { code: "TOO_MANY_REQUESTS", message: "Too many requests. Slow down." },
  },
});
