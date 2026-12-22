import { Router } from "express";
import * as controller from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { authLimiter } from "../middleware/rate-limit";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../validators/auth";

export const authRouter = Router();

authRouter.post("/register", authLimiter, validate(registerSchema), controller.register);
authRouter.post("/login", authLimiter, validate(loginSchema), controller.login);
authRouter.post("/refresh", controller.refresh);
authRouter.post("/logout", controller.logout);

authRouter.get("/me", requireAuth, controller.me);
authRouter.patch("/me", requireAuth, validate(updateProfileSchema), controller.updateProfile);
authRouter.post(
  "/change-password",
  requireAuth,
  authLimiter,
  validate(changePasswordSchema),
  controller.changePassword,
);
