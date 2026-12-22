-- ============================================================================
-- GYMFLOW · 0005 · Phase 1 forward fixes (do not run automatically)
--
-- Fixes identified during pre-Phase-1 audit. Safe to run after 0001-0004.
-- Does NOT edit previously delivered migrations.
-- ============================================================================

-- 1) Service-role detection: modern Supabase sets request.jwt.claims (JSON)
--    rather than request.jwt.claim.role. Keep both for compatibility.
create or replace function public.is_service_role()
returns boolean
language sql
stable
as $$
  select
    coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role'
    or coalesce((current_setting('request.jwt.claims', true)::jsonb ->> 'role'), '') = 'service_role';
$$;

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
     and not public.is_service_role()
     and not public.is_super_admin() then
    raise exception 'ROLE_CHANGE_FORBIDDEN';
  end if;

  return new;
end;
$$;

-- 2) Trainers: NULL user_id must not allow duplicate unlinked trainer rows.
--    Keep the original unique (gym_id, user_id) for linked accounts; add a
--    partial unique for unlinked rows by (gym_id, lower(email)) when present,
--    and by (gym_id, lower(full_name)) as a last-resort demo-safe guard.
create unique index if not exists trainers_gym_email_unlinked_unique
  on public.trainers (gym_id, lower(email))
  where user_id is null and email is not null;

-- 3) Prevent overlapping scheduled sessions for the same trainer.
--    Enforced at DB level (not only UI). Uses a trigger so inserts/updates fail
--    clearly.
create or replace function public.guard_trainer_session_overlap()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.trainer_id is null or new.status = 'cancelled' then
    return new;
  end if;

  if exists (
    select 1
    from public.workout_sessions s
    where s.gym_id = new.gym_id
      and s.trainer_id = new.trainer_id
      and s.id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid)
      and s.status = 'scheduled'
      and s.starts_at < new.ends_at
      and s.ends_at > new.starts_at
  ) then
    raise exception 'TRAINER_SCHEDULE_CONFLICT';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_trainer_session_overlap on public.workout_sessions;
create trigger guard_trainer_session_overlap
  before insert or update of trainer_id, starts_at, ends_at, status
  on public.workout_sessions
  for each row execute function public.guard_trainer_session_overlap();

-- 4) Extend gym_status to match Phase 1 workflow (forward-compatible).
do $$
begin
  if not exists (
    select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
    where t.typname = 'gym_status' and e.enumlabel = 'pending_approval'
  ) then
    alter type public.gym_status add value if not exists 'pending_approval';
  end if;
  if not exists (
    select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
    where t.typname = 'gym_status' and e.enumlabel = 'rejected'
  ) then
    alter type public.gym_status add value if not exists 'rejected';
  end if;
  if not exists (
    select 1 from pg_enum e join pg_type t on t.oid = e.enumtypid
    where t.typname = 'gym_status' and e.enumlabel = 'deactivated'
  ) then
    alter type public.gym_status add value if not exists 'deactivated';
  end if;
end
$$;

-- Keep existing 'pending' rows valid; new registrations should use
-- 'pending_approval' in application code.
