import type { Request, Response } from "express";
import * as gymService from "../services/gym.service";
import * as planService from "../services/plan.service";
import * as sessionService from "../services/session.service";
import { gymAccessFor } from "../middleware/auth";

export async function list(req: Request, res: Response) {
  const result = await gymService.listGyms(req.query as never);
  res.json({ data: result });
}

export async function detail(req: Request, res: Response) {
  const gym = await gymService.getGymBySlug(String(req.params.slug));
  res.json({ data: gym });
}

export async function create(req: Request, res: Response) {
  const gym = await gymService.createGym(req.user!.id, req.body);
  res.status(201).json({ data: gym });
}

export async function update(req: Request, res: Response) {
  const gym = await gymService.updateGym(String(req.params.gymId), req.body);
  res.json({ data: gym });
}

export async function listPlans(req: Request, res: Response) {
  const gymId = String(req.params.gymId);

  // Inactive plans are only visible to the gym's own admins.
  let includeInactive = false;
  if (req.user) {
    if (req.user.role === "super_admin") {
      includeInactive = true;
    } else {
      const access = await gymAccessFor(req.user, gymId);
      includeInactive = access?.role === "gym_admin";
    }
  }

  const plans = await planService.listPlans(gymId, includeInactive);
  res.json({ data: plans });
}

export async function createPlan(req: Request, res: Response) {
  const plan = await planService.createPlan(String(req.params.gymId), req.body);
  res.status(201).json({ data: plan });
}

export async function updatePlan(req: Request, res: Response) {
  const plan = await planService.updatePlan(
    String(req.params.gymId),
    String(req.params.planId),
    req.body,
  );
  res.json({ data: plan });
}

export async function listSessions(req: Request, res: Response) {
  const sessions = await sessionService.listSessions(
    String(req.params.gymId),
    req.query as { from?: Date; to?: Date },
    req.user?.id,
  );
  res.json({ data: sessions });
}

export async function createSession(req: Request, res: Response) {
  const session = await sessionService.createSession(
    String(req.params.gymId),
    req.user!.id,
    req.body,
  );
  res.status(201).json({ data: session });
}

export async function cancelSession(req: Request, res: Response) {
  const session = await sessionService.cancelSession(
    String(req.params.gymId),
    String(req.params.sessionId),
  );
  res.json({ data: session });
}

