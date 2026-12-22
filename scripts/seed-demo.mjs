#!/usr/bin/env node
/**
 * GYMFLOW · demo account provisioning
 *
 * Creates the four demo auth users with the Supabase Admin API, then links them
 * to the seeded demo gym with the correct roles.
 *
 *   node --env-file=.env.local scripts/seed-demo.mjs
 *   (or: npm run seed:demo)
 *
 * Requires in .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY   <-- server only, never expose to the browser
 *
 * Run supabase/migrations/0004_demo_seed.sql first.
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.\n" +
      "Add them to .env.local, then re-run: npm run seed:demo",
  );
  process.exit(1);
}

const admin = createClient(url, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const PASSWORD = process.env.DEMO_PASSWORD ?? "Gymflow#2026";
const GYM_SLUG = "ironhouse-kilimani";

const accounts = [
  {
    email: "super@gymflow.demo",
    fullName: "Platform Owner",
    role: "super_admin",
    gymRole: null,
  },
  {
    email: "admin@ironhouse.demo",
    fullName: "Grace Wanjiku",
    role: "gym_admin",
    gymRole: "gym_admin",
  },
  {
    email: "trainer@ironhouse.demo",
    fullName: "Amina Kariuki",
    role: "member",
    gymRole: "trainer",
    trainerName: "Amina Kariuki",
  },
  {
    email: "member@ironhouse.demo",
    fullName: "Kevin Mwangi",
    role: "member",
    gymRole: "member",
    purchasePlan: "Monthly Standard",
  },
  {
    email: "member2@ironhouse.demo",
    fullName: "Faith Njeri",
    role: "member",
    gymRole: "member",
    purchasePlan: "Weekly Pass",
  },
];

async function findUserByEmail(email) {
  let page = 1;
  for (;;) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const match = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (match) return match;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function ensureUser(account) {
  const existing = await findUserByEmail(account.email);
  if (existing) {
    console.log(`· user exists  ${account.email}`);
    return existing.id;
  }

  const { data, error } = await admin.auth.admin.createUser({
    email: account.email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: account.fullName },
  });

  if (error) throw new Error(`createUser ${account.email}: ${error.message}`);
  console.log(`+ user created ${account.email}`);
  return data.user.id;
}

async function main() {
  const { data: gym, error: gymError } = await admin
    .from("gyms")
    .select("id, name")
    .eq("slug", GYM_SLUG)
    .maybeSingle();

  if (gymError) throw gymError;
  if (!gym) {
    throw new Error(
      `Demo gym "${GYM_SLUG}" not found. Run supabase/migrations/20261213000400_demo_seed.sql first.`,
    );
  }

  console.log(`Seeding demo accounts into: ${gym.name}\n`);

  for (const account of accounts) {
    const userId = await ensureUser(account);

    // Platform role lives on profiles and is guarded by a trigger.
    const { error: profileError } = await admin
      .from("profiles")
      .update({ full_name: account.fullName, role: account.role })
      .eq("id", userId);
    if (profileError) throw profileError;

    if (account.gymRole) {
      const { error: memberError } = await admin
        .from("gym_memberships")
        .upsert(
          { gym_id: gym.id, user_id: userId, role: account.gymRole, status: "active" },
          { onConflict: "gym_id,user_id" },
        );
      if (memberError) throw memberError;
    }

    if (account.trainerName) {
      const { error: trainerError } = await admin
        .from("trainers")
        .update({ user_id: userId })
        .eq("gym_id", gym.id)
        .eq("full_name", account.trainerName);
      if (trainerError) throw trainerError;
    }

    if (account.purchasePlan) {
      const { data: plan, error: planError } = await admin
        .from("membership_plans")
        .select("id, duration_days")
        .eq("gym_id", gym.id)
        .eq("name", account.purchasePlan)
        .single();
      if (planError) throw planError;

      const { data: existingSub } = await admin
        .from("member_subscriptions")
        .select("id")
        .eq("gym_id", gym.id)
        .eq("member_id", userId)
        .eq("status", "active")
        .maybeSingle();

      if (!existingSub) {
        const starts = new Date();
        const ends = new Date(starts);
        ends.setDate(ends.getDate() + plan.duration_days - 1);

        const { error: subError } = await admin.from("member_subscriptions").insert({
          gym_id: gym.id,
          member_id: userId,
          plan_id: plan.id,
          status: "active",
          starts_on: starts.toISOString().slice(0, 10),
          ends_on: ends.toISOString().slice(0, 10),
        });
        if (subError) throw subError;
        console.log(`  · active ${account.purchasePlan} subscription added`);
      }
    }
  }

  console.log(`\nDone. All demo accounts use the password: ${PASSWORD}`);
  console.log("Change these credentials before any real deployment.\n");
}

main().catch((error) => {
  console.error("\nSeed failed:", error.message ?? error);
  process.exit(1);
});
