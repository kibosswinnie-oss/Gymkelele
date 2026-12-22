import { Router } from "express";
import * as gyms from "../controllers/gym.controller";
import { optionalAuth, requireAuth, requireGymAdmin, requireGymStaff } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import {
  createGymSchema,
  listGymsQuerySchema,
  planSchema,
  sessionSchema,
  updateGymSchema,
} from "../validators/gym";
import { sessionsQuerySchema } from "../validators/member";

export const gymRouter = Router();

gymRouter.get("/", validate(listGymsQuerySchema, "query"), asyncHandler(gyms.list));
gymRouter.post("/", requireAuth, validate(createGymSchema), asyncHandler(gyms.create));

// Plans and sessions are nested under the gym id.
gymRouter.get("/:gymId/plans", optionalAuth, asyncHandler(gyms.listPlans));
gymRouter.post(
  "/:gymId/plans",
  requireAuth,
  validate(planSchema),
  requireGymAdmin(),
  asyncHandler(gyms.createPlan),
);
gymRouter.patch(
  "/:gymId/plans/:planId",
  requireAuth,
  requireGymAdmin(),
  asyncHandler(gyms.updatePlan),
);

gymRouter.get(
  "/:gymId/sessions",
  optionalAuth,
  validate(sessionsQuerySchema, "query"),
  asyncHandler(gyms.listSessions),
);
gymRouter.post(
  "/:gymId/sessions",
  requireAuth,
  requireGymStaff(),
  validate(sessionSchema),
  asyncHandler(gyms.createSession),
);
gymRouter.post(
  "/:gymId/sessions/:sessionId/cancel",
  requireAuth,
  requireGymStaff(),
  asyncHandler(gyms.cancelSession),
);

// Public detail comes last so it never shadows the nested routes above.
gymRouter.get("/:slug", asyncHandler(gyms.detail));
gymRouter.patch(
  "/:gymId",
  requireAuth,
  requireGymAdmin(),
  validate(updateGymSchema),
  asyncHandler(gyms.update),
);
