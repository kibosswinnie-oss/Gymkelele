-- ============================================================================
-- GYMFLOW · 0001 · Core schema
-- Multi-tenant gym management & booking platform (Kenya, KES, Africa/Nairobi)
--
-- Run order: 0001 -> 0002 -> 0003 -> (optional) 0004 demo data
-- Apply in the Supabase SQL editor or with `supabase db push`.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enumerated types
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'user_role') then
    create type public.user_role as enum ('super_admin', 'gym_admin', 'trainer', 'member');
  end if;
  if not exists (select 1 from pg_type where typname = 'gym_status') then
    create type public.gym_status as enum ('pending', 'active', 'suspended');
  end if;
  if not exists (select 1 from pg_type where typname = 'membership_status') then
    create type public.membership_status as enum ('pending', 'active', 'expired', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'session_status') then
    create type public.session_status as enum ('scheduled', 'cancelled', 'completed');
  end if;
  if not exists (select 1 from pg_type where typname = 'booking_status') then
    create type public.booking_status as enum ('confirmed', 'cancelled', 'attended', 'no_show');
  end if;
  if not exists (select 1 from pg_type where typname = 'waitlist_status') then
    create type public.waitlist_status as enum ('waiting', 'promoted', 'expired', 'cancelled');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_status') then
    create type public.payment_status as enum ('pending', 'successful', 'failed', 'cancelled', 'refunded');
  end if;
  if not exists (select 1 from pg_type where typname = 'payment_provider') then
    create type public.payment_provider as enum ('demo', 'mpesa');
  end if;
  if not exists (select 1 from pg_type where typname = 'attendance_method') then
    create type public.attendance_method as enum ('qr', 'manual');
  end if;
end
$$;

-- ---------------------------------------------------------------------------
-- updated_at trigger helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
--    profiles.role is the PLATFORM-level role. Per-gym roles live in
--    gym_memberships. Public sign-up can only ever create 'member'.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text not null,
  full_name   text not null default 'Member',
  phone       text,
  avatar_url  text,
  role        public.user_role not null default 'member',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists profiles_email_key on public.profiles (lower(email));

-- ---------------------------------------------------------------------------
-- 2. gyms (tenant root)
-- ---------------------------------------------------------------------------
create table if not exists public.gyms (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  name            text not null check (char_length(trim(name)) between 2 and 120),
  description     text,
  address         text,
  city            text,
  county          text,
  phone           text,
  email           text,
  logo_url        text,
  cover_url       text,
  operating_hours jsonb not null default '{}'::jsonb,
  amenities       text[] not null default '{}',
  status          public.gym_status not null default 'pending',
  created_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint gyms_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$')
);

create index if not exists gyms_status_idx on public.gyms (status);

-- Branches: every gym has at least one (created automatically as "Main").
create table if not exists public.gym_branches (
  id         uuid primary key default gen_random_uuid(),
  gym_id     uuid not null references public.gyms (id) on delete cascade,
  name       text not null,
  address    text,
  phone      text,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gym_id, name)
);

create index if not exists gym_branches_gym_idx on public.gym_branches (gym_id);

-- ---------------------------------------------------------------------------
-- 3. gym_memberships (tenant link: user <-> gym, with gym-scoped role)
-- ---------------------------------------------------------------------------
create table if not exists public.gym_memberships (
  id         uuid primary key default gen_random_uuid(),
  gym_id     uuid not null references public.gyms (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  role       public.user_role not null,
  status     text not null default 'active'
             check (status in ('invited', 'active', 'suspended')),
  joined_at  timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gym_id, user_id),
  constraint gym_memberships_role_check check (role in ('gym_admin', 'trainer', 'member'))
);

create index if not exists gym_memberships_user_idx on public.gym_memberships (user_id);
create index if not exists gym_memberships_gym_role_idx on public.gym_memberships (gym_id, role);

-- ---------------------------------------------------------------------------
-- 4. trainers
-- ---------------------------------------------------------------------------
create table if not exists public.trainers (
  id             uuid primary key default gen_random_uuid(),
  gym_id         uuid not null references public.gyms (id) on delete cascade,
  user_id        uuid references public.profiles (id) on delete set null,
  full_name      text not null,
  email          text,
  phone          text,
  photo_url      text,
  specialization text,
  bio            text,
  availability   jsonb not null default '{}'::jsonb,
  is_active      boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (gym_id, user_id)
);

create index if not exists trainers_gym_idx on public.trainers (gym_id, is_active);
create index if not exists trainers_user_idx on public.trainers (user_id);

-- ---------------------------------------------------------------------------
-- 5. membership_plans
-- ---------------------------------------------------------------------------
create table if not exists public.membership_plans (
  id            uuid primary key default gen_random_uuid(),
  gym_id        uuid not null references public.gyms (id) on delete cascade,
  name          text not null,
  description   text,
  price_kes     integer not null check (price_kes >= 0),
  duration_days integer not null check (duration_days between 1 and 730),
  benefits      text[] not null default '{}',
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (gym_id, name)
);

create index if not exists membership_plans_gym_idx on public.membership_plans (gym_id, is_active);

-- ---------------------------------------------------------------------------
-- 6. member_subscriptions
-- ---------------------------------------------------------------------------
create table if not exists public.member_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  gym_id     uuid not null references public.gyms (id) on delete cascade,
  member_id  uuid not null references public.profiles (id) on delete cascade,
  plan_id    uuid not null references public.membership_plans (id) on delete restrict,
  status     public.membership_status not null default 'pending',
  starts_on  date not null default current_date,
  ends_on    date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint member_subscriptions_dates check (ends_on >= starts_on)
);

create index if not exists member_subscriptions_member_idx
  on public.member_subscriptions (member_id, status);
create index if not exists member_subscriptions_gym_idx
  on public.member_subscriptions (gym_id, status, ends_on);

-- ---------------------------------------------------------------------------
-- 7. workout_sessions
--    A single starts_at/ends_at range enables conflict + overlap maths.
-- ---------------------------------------------------------------------------
create table if not exists public.workout_sessions (
  id           uuid primary key default gen_random_uuid(),
  gym_id       uuid not null references public.gyms (id) on delete cascade,
  branch_id    uuid references public.gym_branches (id) on delete set null,
  trainer_id   uuid references public.trainers (id) on delete set null,
  name         text not null,
  category     text not null,
  description  text,
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  capacity     integer not null check (capacity between 1 and 500),
  difficulty   text not null default 'all_levels'
               check (difficulty in ('beginner', 'intermediate', 'advanced', 'all_levels')),
  room         text,
  status       public.session_status not null default 'scheduled',
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint workout_sessions_time_order check (ends_at > starts_at)
);

create index if not exists workout_sessions_gym_time_idx
  on public.workout_sessions (gym_id, starts_at);
create index if not exists workout_sessions_trainer_time_idx
  on public.workout_sessions (trainer_id, starts_at);

-- ---------------------------------------------------------------------------
-- 8. session_bookings
-- ---------------------------------------------------------------------------
create table if not exists public.session_bookings (
  id          uuid primary key default gen_random_uuid(),
  gym_id      uuid not null references public.gyms (id) on delete cascade,
  session_id  uuid not null references public.workout_sessions (id) on delete cascade,
  member_id   uuid not null references public.profiles (id) on delete cascade,
  status      public.booking_status not null default 'confirmed',
  booked_at   timestamptz not null default now(),
  cancelled_at timestamptz,
  attended_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Partial unique: a member may cancel and re-book, but never hold two live spots.
create unique index if not exists session_bookings_active_unique
  on public.session_bookings (session_id, member_id)
  where status in ('confirmed', 'attended');

create index if not exists session_bookings_session_idx
  on public.session_bookings (session_id, status);
create index if not exists session_bookings_member_idx
  on public.session_bookings (member_id, status);

-- ---------------------------------------------------------------------------
-- 9. session_waitlists
-- ---------------------------------------------------------------------------
create table if not exists public.session_waitlists (
  id          uuid primary key default gen_random_uuid(),
  gym_id      uuid not null references public.gyms (id) on delete cascade,
  session_id  uuid not null references public.workout_sessions (id) on delete cascade,
  member_id   uuid not null references public.profiles (id) on delete cascade,
  status      public.waitlist_status not null default 'waiting',
  promoted_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists session_waitlists_waiting_unique
  on public.session_waitlists (session_id, member_id)
  where status = 'waiting';

create index if not exists session_waitlists_session_idx
  on public.session_waitlists (session_id, status, created_at);

-- ---------------------------------------------------------------------------
-- 10. payments
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id                  uuid primary key default gen_random_uuid(),
  gym_id              uuid not null references public.gyms (id) on delete cascade,
  member_id           uuid not null references public.profiles (id) on delete restrict,
  plan_id             uuid references public.membership_plans (id) on delete set null,
  subscription_id     uuid references public.member_subscriptions (id) on delete set null,
  provider            public.payment_provider not null default 'demo',
  amount_kes          integer not null check (amount_kes > 0),
  currency            text not null default 'KES' check (currency = 'KES'),
  phone               text,
  status              public.payment_status not null default 'pending',
  checkout_request_id text,
  merchant_request_id text,
  provider_reference  text,
  mpesa_receipt       text,
  failure_reason      text,
  is_demo             boolean not null default true,
  initiated_at        timestamptz not null default now(),
  completed_at        timestamptz,
  provider_payload    jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint payments_phone_format
    check (phone is null or phone ~ '^254[17][0-9]{8}$')
);

-- Idempotency: a provider reference maps to exactly one payment row.
create unique index if not exists payments_provider_reference_unique
  on public.payments (provider, provider_reference)
  where provider_reference is not null;

create index if not exists payments_member_idx on public.payments (member_id, created_at desc);
create index if not exists payments_gym_status_idx on public.payments (gym_id, status);

-- ---------------------------------------------------------------------------
-- 11. attendance
-- ---------------------------------------------------------------------------
create table if not exists public.attendance (
  id            uuid primary key default gen_random_uuid(),
  gym_id        uuid not null references public.gyms (id) on delete cascade,
  session_id    uuid not null references public.workout_sessions (id) on delete cascade,
  member_id     uuid not null references public.profiles (id) on delete cascade,
  booking_id    uuid references public.session_bookings (id) on delete set null,
  method        public.attendance_method not null default 'manual',
  checked_in_at timestamptz not null default now(),
  checked_in_by uuid references public.profiles (id) on delete set null,
  unique (session_id, member_id)
);

create index if not exists attendance_gym_idx on public.attendance (gym_id, checked_in_at desc);
create index if not exists attendance_member_idx on public.attendance (member_id, checked_in_at desc);

-- ---------------------------------------------------------------------------
-- 12. workout_routines
-- ---------------------------------------------------------------------------
create table if not exists public.workout_routines (
  id          uuid primary key default gen_random_uuid(),
  gym_id      uuid not null references public.gyms (id) on delete cascade,
  trainer_id  uuid references public.trainers (id) on delete set null,
  member_id   uuid references public.profiles (id) on delete cascade,
  title       text not null,
  description text,
  exercises   jsonb not null default '[]'::jsonb,
  is_template boolean not null default false,
  starts_on   date,
  ends_on     date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists workout_routines_member_idx
  on public.workout_routines (member_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 13. fitness_progress
-- ---------------------------------------------------------------------------
create table if not exists public.fitness_progress (
  id            uuid primary key default gen_random_uuid(),
  gym_id        uuid not null references public.gyms (id) on delete cascade,
  member_id     uuid not null references public.profiles (id) on delete cascade,
  recorded_on   date not null default current_date,
  weight_kg     numeric(5, 2) check (weight_kg is null or weight_kg between 20 and 400),
  body_fat_pct  numeric(4, 1) check (body_fat_pct is null or body_fat_pct between 1 and 70),
  resting_hr    integer check (resting_hr is null or resting_hr between 30 and 200),
  notes         text,
  created_at    timestamptz not null default now(),
  unique (member_id, recorded_on)
);

create index if not exists fitness_progress_member_idx
  on public.fitness_progress (member_id, recorded_on desc);

-- ---------------------------------------------------------------------------
-- 14. notifications
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  gym_id     uuid references public.gyms (id) on delete cascade,
  title      text not null,
  body       text,
  type       text not null default 'info',
  link       text,
  read_at    timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, read_at, created_at desc);

-- ---------------------------------------------------------------------------
-- 15. audit_logs
-- ---------------------------------------------------------------------------
create table if not exists public.audit_logs (
  id         uuid primary key default gen_random_uuid(),
  gym_id     uuid references public.gyms (id) on delete cascade,
  actor_id   uuid references public.profiles (id) on delete set null,
  action     text not null,
  entity     text not null,
  entity_id  uuid,
  metadata   jsonb not null default '{}'::jsonb,
  ip         text,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_gym_idx on public.audit_logs (gym_id, created_at desc);
create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare
  t text;
begin
  for t in
    select unnest(array[
      'profiles', 'gyms', 'gym_branches', 'gym_memberships', 'trainers',
      'membership_plans', 'member_subscriptions', 'workout_sessions',
      'session_bookings', 'session_waitlists', 'payments', 'workout_routines'
    ])
  loop
    execute format(
      'drop trigger if exists set_updated_at on public.%I', t
    );
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t
    );
  end loop;
end
$$;

-- ---------------------------------------------------------------------------
-- Profile bootstrap: every auth user gets a profile with role 'member'.
-- The client can never supply a role.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), split_part(coalesce(new.email, 'member'), '@', 1)),
    nullif(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Block any profile role change unless performed by a super admin or the
-- service role. Defence in depth on top of RLS.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.id is distinct from old.id then
    raise exception 'PROFILE_ID_IMMUTABLE';
  end if;

  if new.role is distinct from old.role
     and coalesce(current_setting('request.jwt.claim.role', true), '') <> 'service_role'
     and not public.is_super_admin() then
    raise exception 'ROLE_CHANGE_FORBIDDEN';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Creating a gym automatically creates its primary branch and links the
-- creator as gym_admin, so a brand-new gym owner is never locked out.
create or replace function public.handle_new_gym()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.gym_branches (gym_id, name, address, phone, is_primary)
  values (new.id, 'Main', new.address, new.phone, true)
  on conflict (gym_id, name) do nothing;

  if new.created_by is not null then
    insert into public.gym_memberships (gym_id, user_id, role, status)
    values (new.id, new.created_by, 'gym_admin', 'active')
    on conflict (gym_id, user_id) do update set role = 'gym_admin', status = 'active';
  end if;

  return new;
end;
$$;

drop trigger if exists on_gym_created on public.gyms;
create trigger on_gym_created
  after insert on public.gyms
  for each row execute function public.handle_new_gym();

-- ---------------------------------------------------------------------------
-- Expire memberships whose end date has passed (safe to run from a cron/edge
-- function). Keeps "active" honest without trusting client clocks.
-- ---------------------------------------------------------------------------
create or replace function public.expire_stale_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.member_subscriptions
     set status = 'expired'
   where status = 'active'
     and ends_on < current_date;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;
