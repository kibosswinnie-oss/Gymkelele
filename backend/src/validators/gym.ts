import { z } from "zod";

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case words separated by hyphens.");

export const createGymSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: slug.optional(),
  description: z.string().trim().max(2000).optional(),
  address: z.string().trim().max(200).optional(),
  city: z.string().trim().max(80).optional(),
  county: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(20).optional(),
  email: z.string().trim().toLowerCase().email().optional(),
  amenities: z.array(z.string().trim().min(1).max(40)).max(30).optional(),
});

export const updateGymSchema = createGymSchema.partial().extend({
  status: z.enum(["pending", "active", "suspended"]).optional(),
});

export const listGymsQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  city: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

export const planSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(1000).optional(),
  priceKes: z.coerce.number().int().min(0).max(5_000_000),
  durationDays: z.coerce.number().int().min(1).max(730),
  benefits: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
  isActive: z.coerce.boolean().optional(),
});

export const sessionSchema = z
  .object({
    name: z.string().trim().min(2).max(160),
    category: z.string().trim().min(2).max(80),
    description: z.string().trim().max(2000).optional(),
    startsAt: z.coerce.date(),
    endsAt: z.coerce.date(),
    capacity: z.coerce.number().int().min(1).max(500),
    trainerId: z.string().uuid().optional().nullable(),
    branchId: z.string().uuid().optional().nullable(),
    difficulty: z.enum(["beginner", "intermediate", "advanced", "all_levels"]).default("all_levels"),
    room: z.string().trim().max(120).optional(),
  })
  .refine((value) => value.endsAt > value.startsAt, {
    message: "The end time must be after the start time.",
    path: ["endsAt"],
  });

export const bookingSchema = z.object({
  sessionId: z.string().uuid("Choose a valid session."),
});

export const createTrainerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().optional(),
  phone: z.string().trim().max(20).optional(),
  specialization: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(1000).optional(),
});
