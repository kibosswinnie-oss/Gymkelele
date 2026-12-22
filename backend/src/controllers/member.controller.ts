import type { Request, Response } from "express";
import * as memberService from "../services/member.service";
import * as bookingService from "../services/booking.service";
import { subscriptionModel } from "../models/subscription.model";

export async function dashboard(req: Request, res: Response) {
  const data = await memberService.getDashboard(req.user!.id);
  res.json({ data });
}

export async function bookings(req: Request, res: Response) {
  const data = await bookingService.listMyBookings(req.user!.id);
  res.json({ data });
}

export async function subscriptions(req: Request, res: Response) {
  const data = await subscriptionModel.listForMember(req.user!.id);
  res.json({ data });
}

export async function progress(req: Request, res: Response) {
  const data = await memberService.listProgress(req.user!.id);
  res.json({ data });
}

export async function addProgress(req: Request, res: Response) {
  const data = await memberService.addProgress(req.user!.id, req.body);
  res.status(201).json({ data });
}
