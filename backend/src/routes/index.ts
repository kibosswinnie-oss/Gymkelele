import { Router } from "express";
import { authRouter } from "./auth.routes";
import { gymRouter } from "./gym.routes";
import { memberRouter } from "./member.routes";
import { paymentRouter } from "./payment.routes";
import { adminRouter } from "./admin.routes";
import { prisma } from "../config/prisma";

export const apiRouter = Router();

apiRouter.get("/health", async (_req, res) => {
  let database = "down";
  try {
    await prisma.$queryRaw`select 1`;
    database = "up";
  } catch {
    database = "down";
  }

  res.status(database === "up" ? 200 : 503).json({
    data: {
      status: database === "up" ? "ok" : "degraded",
      database,
      time: new Date().toISOString(),
    },
  });
});

apiRouter.use("/auth", authRouter);
apiRouter.use("/gyms", gymRouter);
apiRouter.use("/member", memberRouter);
apiRouter.use("/payments", paymentRouter);
apiRouter.use("/admin", adminRouter);
