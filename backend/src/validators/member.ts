import { z } from "zod";

export const initiatePaymentSchema = z.object({
  planId: z.string().uuid("Choose a valid plan."),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/\s+/g, ""))
    .refine((value) => /^254[17]\d{8}$/.test(value), {
      message: "Use Kenyan format 2547XXXXXXXX or 2541XXXXXXXX.",
    }),
});

export const progressSchema = z.object({
  gymId: z.string().uuid(),
  weightKg: z.coerce.number().min(20).max(400).optional(),
  bodyFatPct: z.coerce.number().min(1).max(70).optional(),
  restingHr: z.coerce.number().int().min(30).max(200).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const sessionsQuerySchema = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});
