import { Router } from "express";
import * as member from "../controllers/member.controller";
import * as booking from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { bookingSchema } from "../validators/gym";
import { progressSchema } from "../validators/member";

export const memberRouter = Router();

memberRouter.use(requireAuth);

memberRouter.get("/dashboard", asyncHandler(member.dashboard));
memberRouter.get("/bookings", asyncHandler(member.bookings));
memberRouter.get("/subscriptions", asyncHandler(member.subscriptions));
memberRouter.get("/progress", asyncHandler(member.progress));
memberRouter.post("/progress", validate(progressSchema), asyncHandler(member.addProgress));

memberRouter.post("/bookings", validate(bookingSchema), asyncHandler(booking.book));
memberRouter.delete("/bookings/:bookingId", asyncHandler(booking.cancel));
memberRouter.post("/waitlist/:sessionId", asyncHandler(booking.waitlist));
