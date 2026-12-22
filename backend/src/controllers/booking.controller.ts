import type { Request, Response } from "express";
import * as bookingService from "../services/booking.service";

export async function book(req: Request, res: Response) {
  const booking = await bookingService.bookSession(req.user!.id, req.body.sessionId);
  res.status(201).json({ data: booking });
}

export async function cancel(req: Request, res: Response) {
  const booking = await bookingService.cancelBooking(req.user!.id, String(req.params.bookingId));
  res.json({ data: booking });
}

export async function waitlist(req: Request, res: Response) {
  const entry = await bookingService.joinWaitlist(req.user!.id, String(req.params.sessionId));
  res.status(201).json({ data: entry });
}
