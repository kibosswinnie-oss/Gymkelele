import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Demo data for local development.
 * Every account here is a demo account. Nothing in the seed claims to be a
 * real customer.
 */
const prisma = new PrismaClient();
const password = process.env.DEMO_PASSWORD ?? "Gymflow#2026";

async function main() {
  const passwordHash = await bcrypt.hash(password, 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: "super@gymflow.test" },
    update: { passwordHash },
    create: {
      email: "super@gymflow.test",
      fullName: "Platform Admin",
      passwordHash,
      role: "super_admin",
    },
  });

  const owner = await prisma.user.upsert({
    where: { email: "admin@gymflow.test" },
    update: { passwordHash },
    create: {
      email: "admin@gymflow.test",
      fullName: "Gym Owner",
      passwordHash,
      role: "gym_admin",
    },
  });

  const member = await prisma.user.upsert({
    where: { email: "member@gymflow.test" },
    update: { passwordHash },
    create: {
      email: "member@gymflow.test",
      fullName: "Demo Member",
      phone: "254712345678",
      passwordHash,
      role: "member",
    },
  });

  const gym = await prisma.gym.upsert({
    where: { slug: "demo-strength-studio" },
    update: {},
    create: {
      slug: "demo-strength-studio",
      name: "Demo Strength Studio",
      description: "Sample gym used for local development. Replace with real gym data.",
      city: "Nairobi",
      county: "Nairobi",
      address: "Sample address, Kilimani",
      phone: "254700000000",
      status: "active",
      createdBy: owner.id,
      amenities: ["Free weights", "Showers", "Parking"],
      branches: { create: { name: "Main", isPrimary: true } },
    },
  });

  for (const [userId, role] of [
    [owner.id, "gym_admin"],
    [member.id, "member"],
  ] as const) {
    await prisma.gymMembership.upsert({
      where: { gymId_userId: { gymId: gym.id, userId } },
      update: { role },
      create: { gymId: gym.id, userId, role, status: "active" },
    });
  }

  const trainer = await prisma.trainer.upsert({
    where: { gymId_userId: { gymId: gym.id, userId: superAdmin.id } },
    update: {},
    create: {
      gymId: gym.id,
      userId: superAdmin.id,
      fullName: "Demo Trainer",
      specialization: "Strength and conditioning",
    },
  }).catch(async () => {
    const existing = await prisma.trainer.findFirst({ where: { gymId: gym.id } });
    if (existing) return existing;
    return prisma.trainer.create({
      data: {
        gymId: gym.id,
        fullName: "Demo Trainer",
        specialization: "Strength and conditioning",
      },
    });
  });

  const plans = [
    { name: "Monthly Standard", priceKes: 3500, durationDays: 30, benefits: ["Gym floor", "8 classes"] },
    { name: "Quarterly Pro", priceKes: 9500, durationDays: 90, benefits: ["Unlimited classes", "2 PT sessions"] },
  ];

  for (const plan of plans) {
    await prisma.membershipPlan.upsert({
      where: { gymId_name: { gymId: gym.id, name: plan.name } },
      update: { priceKes: plan.priceKes, durationDays: plan.durationDays },
      create: { gymId: gym.id, ...plan },
    });
  }

  const monthly = await prisma.membershipPlan.findUniqueOrThrow({
    where: { gymId_name: { gymId: gym.id, name: "Monthly Standard" } },
  });

  const existingSub = await prisma.memberSubscription.findFirst({
    where: { gymId: gym.id, memberId: member.id, status: "active" },
  });

  if (!existingSub) {
    const endsOn = new Date();
    endsOn.setDate(endsOn.getDate() + 30);
    await prisma.memberSubscription.create({
      data: {
        gymId: gym.id,
        memberId: member.id,
        planId: monthly.id,
        status: "active",
        endsOn,
      },
    });
  }

  const sessionCount = await prisma.workoutSession.count({ where: { gymId: gym.id } });
  if (sessionCount === 0) {
    const start = new Date();
    start.setDate(start.getDate() + 1);
    start.setHours(6, 0, 0, 0);

    await prisma.workoutSession.createMany({
      data: [
        {
          gymId: gym.id,
          trainerId: trainer.id,
          name: "Morning Strength",
          category: "Strength",
          startsAt: start,
          endsAt: new Date(start.getTime() + 60 * 60 * 1000),
          capacity: 12,
          room: "Main floor",
          createdBy: owner.id,
        },
        {
          gymId: gym.id,
          name: "Evening HIIT",
          category: "HIIT",
          startsAt: new Date(start.getTime() + 12 * 60 * 60 * 1000),
          endsAt: new Date(start.getTime() + 13 * 60 * 60 * 1000),
          capacity: 16,
          room: "Studio A",
          createdBy: owner.id,
        },
      ],
    });
  }

  console.log("Seed complete.");
  console.log(`  super admin: super@gymflow.test / ${password}`);
  console.log(`  gym admin:   admin@gymflow.test / ${password}`);
  console.log(`  member:      member@gymflow.test / ${password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
