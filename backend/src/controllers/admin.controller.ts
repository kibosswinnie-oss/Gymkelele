import type { Request, Response } from "express";
import { gymModel } from "../models/gym.model";
import { paymentModel } from "../models/payment.model";
import { sessionModel } from "../models/session.model";
import { subscriptionModel } from "../models/subscription.model";
import { trainerModel } from "../models/trainer.model";
import { notFound } from "../utils/app-error";

export async function gymDashboard(req: Request, res: Response) {
  const gymId = String(req.params.gymId);
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const gym = await gymModel.findById(gymId);
  if (!gym) throw notFound("Gym not found.");

  const [members, activeSubscriptions, upcomingSessions, revenue, pendingPayments] =
    await Promise.all([
      gymModel.countMembers(gymId),
      subscriptionModel.countActiveForGym(gymId),
      sessionModel.countUpcoming(gymId),
      paymentModel.monthRevenue(gymId, monthStart),
      paymentModel.countPending(gymId),
    ]);

  res.json({
    data: {
      gym,
      totals: {
        members,
        activeSubscriptions,
        upcomingSessions,
        monthRevenueKes: revenue._sum.amountKes ?? 0,
        pendingPayments,
      },
    },
  });
}

export async function listMembers(req: Request, res: Response) {
  const members = await gymModel.listMembers(String(req.params.gymId));
  res.json({ data: members });
}

export async function listPayments(req: Request, res: Response) {
  const payments = await paymentModel.listForGym(String(req.params.gymId));
  res.json({ data: payments });
}

export async function listSessionsWithRoster(req: Request, res: Response) {
  const sessions = await sessionModel.listForGymAdmin(String(req.params.gymId));
  res.json({ data: sessions });
}

export async function createTrainer(req: Request, res: Response) {
  const trainer = await trainerModel.create(String(req.params.gymId), {
    fullName: req.body.fullName,
    email: req.body.email ?? null,
    phone: req.body.phone ?? null,
    specialization: req.body.specialization ?? null,
    bio: req.body.bio ?? null,
  });
  res.status(201).json({ data: trainer });
}

export async function listTrainers(req: Request, res: Response) {
  const trainers = await trainerModel.listForGym(String(req.params.gymId));
  res.json({ data: trainers });
}
