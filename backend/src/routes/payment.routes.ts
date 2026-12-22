import { Router } from "express";
import * as payments from "../controllers/payment.controller";
import { requireAuth } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { asyncHandler } from "../utils/async-handler";
import { initiatePaymentSchema } from "../validators/member";

export const paymentRouter = Router();

// Provider callback. Public by necessity, but it cannot activate anything.
paymentRouter.post("/mpesa/callback", asyncHandler(payments.mpesaCallback));

paymentRouter.use(requireAuth);

paymentRouter.post("/", validate(initiatePaymentSchema), asyncHandler(payments.initiate));
paymentRouter.get("/", asyncHandler(payments.listMine));
paymentRouter.get("/:paymentId", asyncHandler(payments.detail));
