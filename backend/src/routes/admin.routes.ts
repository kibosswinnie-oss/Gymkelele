import { Router } from "express";
import * as admin from "../controllers/admin.controller";
import { requireAuth, requireGymAdmin } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { createTrainerSchema } from "../validators/gym";

export const adminRouter = Router();

adminRouter.use(requireAuth);

adminRouter.get(
  "/gyms/:gymId/dashboard",
  requireGymAdmin(),
  asyncHandler(admin.gymDashboard),
);
adminRouter.get("/gyms/:gymId/members", requireGymAdmin(), asyncHandler(admin.listMembers));
adminRouter.get("/gyms/:gymId/payments", requireGymAdmin(), asyncHandler(admin.listPayments));
adminRouter.get(
  "/gyms/:gymId/sessions",
  requireGymAdmin(),
  asyncHandler(admin.listSessionsWithRoster),
);
adminRouter.get("/gyms/:gymId/trainers", requireGymAdmin(), asyncHandler(admin.listTrainers));
adminRouter.post(
  "/gyms/:gymId/trainers",
  requireGymAdmin(),
  validate(createTrainerSchema),
  asyncHandler(admin.createTrainer),
);
