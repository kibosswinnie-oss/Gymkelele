import { prisma } from "../config/prisma";
import { gymModel } from "../models/gym.model";
import { conflict, notFound } from "../utils/app-error";

type ListQuery = { q?: string; city?: string; page: number; pageSize: number };

export async function listGyms({ q, city, page, pageSize }: ListQuery) {
  const where = {
    status: "active" as const,
    ...(city ? { city: { equals: city, mode: "insensitive" as const } } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { city: { contains: q, mode: "insensitive" as const } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    gymModel.findMany(where, (page - 1) * pageSize, pageSize),
    gymModel.count(where),
  ]);

  return {
    items,
    pagination: { page, pageSize, total, pages: Math.max(1, Math.ceil(total / pageSize)) },
  };
}

export async function getGymBySlug(slug: string) {
  const gym = await gymModel.findBySlug(slug);
  if (!gym) throw notFound("That gym was not found.");
  return gym;
}

export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export async function createGym(
  ownerId: string,
  input: {
    name: string;
    slug?: string;
    description?: string;
    address?: string;
    city?: string;
    county?: string;
    phone?: string;
    email?: string;
    amenities?: string[];
  },
) {
  const slug = input.slug ?? slugify(input.name);
  if (!slug) throw conflict("Choose a gym name that contains letters or numbers.");
  if (await gymModel.slugTaken(slug)) {
    throw conflict("That gym address is already taken. Try another name.");
  }

  return prisma.$transaction(async (tx) => {
    const gym = await gymModel.create(
      {
        name: input.name,
        slug,
        description: input.description ?? null,
        address: input.address ?? null,
        city: input.city ?? null,
        county: input.county ?? null,
        phone: input.phone ?? null,
        email: input.email ?? null,
        amenities: input.amenities ?? [],
        status: "pending",
        creator: { connect: { id: ownerId } },
        branches: { create: { name: "Main", isPrimary: true } },
      },
      tx,
    );

    await gymModel.addMembership(
      { gymId: gym.id, userId: ownerId, role: "gym_admin", status: "active" },
      tx,
    );

    return gym;
  });
}

export async function updateGym(gymId: string, input: Record<string, unknown>) {
  return gymModel.update(gymId, input as never);
}
