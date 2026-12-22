import { planModel } from "../models/plan.model";
import { notFound } from "../utils/app-error";

type PlanInput = {
  name: string;
  description?: string;
  priceKes: number;
  durationDays: number;
  benefits?: string[];
  isActive?: boolean;
};

export function listPlans(gymId: string, includeInactive = false) {
  return planModel.findMany(gymId, includeInactive);
}

export async function createPlan(gymId: string, input: PlanInput) {
  return planModel.create(gymId, {
    name: input.name,
    description: input.description ?? null,
    priceKes: input.priceKes,
    durationDays: input.durationDays,
    benefits: input.benefits ?? [],
    isActive: input.isActive ?? true,
  });
}

export async function updatePlan(gymId: string, planId: string, input: Partial<PlanInput>) {
  const plan = await planModel.findInGym(planId, gymId);
  if (!plan) throw notFound("That plan was not found for this gym.");

  return planModel.update(planId, {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.priceKes !== undefined ? { priceKes: input.priceKes } : {}),
    ...(input.durationDays !== undefined ? { durationDays: input.durationDays } : {}),
    ...(input.benefits !== undefined ? { benefits: input.benefits } : {}),
    ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
  });
}
