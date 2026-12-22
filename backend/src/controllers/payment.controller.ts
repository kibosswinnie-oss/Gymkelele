import type { Request, Response } from "express";
import * as paymentService from "../services/payment.service";

export async function initiate(req: Request, res: Response) {
  const payment = await paymentService.initiatePayment(
    req.user!.id,
    req.body.planId,
    req.body.phone,
  );
  res.status(201).json({ data: payment });
}

export async function listMine(req: Request, res: Response) {
  const payments = await paymentService.listMyPayments(req.user!.id);
  res.json({ data: payments });
}

export async function detail(req: Request, res: Response) {
  const payment = await paymentService.getPayment(req.user!.id, String(req.params.paymentId));
  res.json({ data: payment });
}

/**
 * Daraja callback endpoint. It is intentionally closed until the M-Pesa
 * adapter is implemented: accepting callbacks early would let an unverified
 * request activate a membership.
 */
export async function mpesaCallback(_req: Request, res: Response) {
  res.status(202).json({ data: { received: true, ignored: "M-Pesa is not enabled." } });
}
