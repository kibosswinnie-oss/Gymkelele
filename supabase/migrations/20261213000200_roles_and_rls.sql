-- ============================================================================
-- GYMFLOW · 0002 · Role helpers + Row Level Security
--
-- All helpers are SECURITY DEFINER so policies never recurse into the table
-- they are protecting. They only ever read the caller's identity from the JWT.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;

create or replace function public.gym_role(p_gym_id uuid)
returns public.user_role
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select role from public.gym_memberships
  where gym_id = p_gym_id and user_id = auth.uid() and status = 'active'
  limit 1;
$$;

create or replace function public.has_gym_access(p_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.gym_memberships
    where gym_id = p_gym_id and user_id = auth.uid() and status = 'active'
  ) or public.is_super_admin();
$$;

create or replace function public.is_gym_admin(p_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_super_admin() or exists (
    select 1 from public.gym_memberships
    where gym_id = p_gym_id
      and user_id = auth.uid()
      and role = 'gym_admin'
      and status = 'active'
  );
$$;

create or replace function public.is_gym_staff(p_gym_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select public.is_super_admin() or exists (
    select 1 from public.gym_memberships
    where gym_id = p_gym_id
      and user_id = auth.uid()
      and role in ('gym_admin', 'trainer')
      and status = 'active'
  );
$$;

-- True when the caller shares at least one active gym with p_user_id.
-- Used to let staff see the profiles of their own members without exposing
-- another tenant's people.
create or replace function public.shares_gym_with(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select p_user_id = auth.uid()
      or public.is_super_admin()
      or exists (
        select 1
        from public.gym_memberships me
        join public.gym_memberships them on them.gym_id = me.gym_id
        where me.user_id = auth.uid()
          and me.status = 'active'
          and them.user_id = p_user_id
          and them.status = 'active'
      );
$$;

create or replace function public.has_active_subscription(p_gym_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.member_subscriptions
    where gym_id = p_gym_id
      and member_id = p_user_id
      and status = 'active'
      and starts_on <= current_date
      and ends_on >= current_date
  );
$$;

create or replace function public.is_session_trainer(p_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.workout_sessions s
    join public.trainers t on t.id = s.trainer_id
    where s.id = p_session_id and t.user_id = auth.uid()
  );
$$;

grant execute on function public.is_super_admin() to authenticated, anon;
grant execute on function public.gym_role(uuid) to authenticated;
grant execute on function public.has_gym_access(uuid) to authenticated, anon;
grant execute on function public.is_gym_admin(uuid) to authenticated;
grant execute on function public.is_gym_staff(uuid) to authenticated;
grant execute on function public.shares_gym_with(uuid) to authenticated;
grant execute on function public.has_active_subscription(uuid, uuid) to authenticated;
grant execute on function public.is_session_trainer(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Enable RLS everywhere (default deny)
-- ---------------------------------------------------------------------------
alter table public.profiles            enable row level security;
alter table public.gyms                enable row level security;
alter table public.gym_branches        enable row level security;
alter table public.gym_memberships     enable row level security;
alter table public.trainers            enable row level security;
alter table public.membership_plans    enable row level security;
alter table public.member_subscriptions enable row level security;
alter table public.workout_sessions    enable row level security;
alter table public.session_bookings    enable row level security;
alter table public.session_waitlists   enable row level security;
alter table public.payments            enable row level security;
alter table public.attendance          enable row level security;
alter table public.workout_routines    enable row level security;
alter table public.fitness_progress    enable row level security;
alter table public.notifications       enable row level security;
alter table public.audit_logs          enable row level security;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select to authenticated
  using (public.shares_gym_with(id));

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists profiles_delete_super on public.profiles;
create policy profiles_delete_super on public.profiles
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- gyms
-- ---------------------------------------------------------------------------
drop policy if exists gyms_select_public on public.gyms;
create policy gyms_select_public on public.gyms
  for select to anon, authenticated
  using (status = 'active' or public.has_gym_access(id));

drop policy if exists gyms_insert_self on public.gyms;
create policy gyms_insert_self on public.gyms
  for insert to authenticated
  with check (created_by = auth.uid() and status = 'pending');

drop policy if exists gyms_update_admin on public.gyms;
create policy gyms_update_admin on public.gyms
  for update to authenticated
  using (public.is_gym_admin(id))
  with check (public.is_gym_admin(id));

drop policy if exists gyms_delete_super on public.gyms;
create policy gyms_delete_super on public.gyms
  for delete to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- gym_branches
-- ---------------------------------------------------------------------------
drop policy if exists gym_branches_select on public.gym_branches;
create policy gym_branches_select on public.gym_branches
  for select to anon, authenticated
  using (public.has_gym_access(gym_id));

drop policy if exists gym_branches_write on public.gym_branches;
create policy gym_branches_write on public.gym_branches
  for all to authenticated
  using (public.is_gym_admin(gym_id))
  with check (public.is_gym_admin(gym_id));

-- ---------------------------------------------------------------------------
-- gym_memberships
-- ---------------------------------------------------------------------------
drop policy if exists gym_memberships_select on public.gym_memberships;
create policy gym_memberships_select on public.gym_memberships
  for select to authenticated
  using (user_id = auth.uid() or public.is_gym_staff(gym_id));

drop policy if exists gym_memberships_insert_admin on public.gym_memberships;
create policy gym_memberships_insert_admin on public.gym_memberships
  for insert to authenticated
  with check (public.is_gym_admin(gym_id));

drop policy if exists gym_memberships_update_admin on public.gym_memberships;
create policy gym_memberships_update_admin on public.gym_memberships
  for update to authenticated
  using (public.is_gym_admin(gym_id))
  with check (public.is_gym_admin(gym_id));

drop policy if exists gym_memberships_delete_admin on public.gym_memberships;
create policy gym_memberships_delete_admin on public.gym_memberships
  for delete to authenticated
  using (public.is_gym_admin(gym_id));

-- ---------------------------------------------------------------------------
-- trainers
-- ---------------------------------------------------------------------------
drop policy if exists trainers_select on public.trainers;
create policy trainers_select on public.trainers
  for select to authenticated
  using (public.has_gym_access(gym_id));

drop policy if exists trainers_insert_admin on public.trainers;
create policy trainers_insert_admin on public.trainers
  for insert to authenticated
  with check (public.is_gym_admin(gym_id));

drop policy if exists trainers_update on public.trainers;
create policy trainers_update on public.trainers
  for update to authenticated
  using (public.is_gym_admin(gym_id) or user_id = auth.uid())
  with check (public.is_gym_admin(gym_id) or user_id = auth.uid());

drop policy if exists trainers_delete_admin on public.trainers;
create policy trainers_delete_admin on public.trainers
  for delete to authenticated
  using (public.is_gym_admin(gym_id));

-- ---------------------------------------------------------------------------
-- membership_plans (active plans are public: marketing + gym showcase)
-- ---------------------------------------------------------------------------
drop policy if exists membership_plans_select on public.membership_plans;
create policy membership_plans_select on public.membership_plans
  for select to anon, authenticated
  using (is_active = true or public.has_gym_access(gym_id));

drop policy if exists membership_plans_write on public.membership_plans;
create policy membership_plans_write on public.membership_plans
  for all to authenticated
  using (public.is_gym_admin(gym_id))
  with check (public.is_gym_admin(gym_id));

-- ---------------------------------------------------------------------------
-- member_subscriptions (written only by server-side payment verification)
-- ---------------------------------------------------------------------------
drop policy if exists member_subscriptions_select on public.member_subscriptions;
create policy member_subscriptions_select on public.member_subscriptions
  for select to authenticated
  using (member_id = auth.uid() or public.is_gym_staff(gym_id));

-- ---------------------------------------------------------------------------
-- workout_sessions
-- ---------------------------------------------------------------------------
drop policy if exists workout_sessions_select on public.workout_sessions;
create policy workout_sessions_select on public.workout_sessions
  for select to authenticated
  using (public.has_gym_access(gym_id));

drop policy if exists workout_sessions_write on public.workout_sessions;
create policy workout_sessions_write on public.workout_sessions
  for all to authenticated
  using (public.is_gym_admin(gym_id))
  with check (public.is_gym_admin(gym_id));

-- ---------------------------------------------------------------------------
-- session_bookings (inserts/updates go through security-definer RPCs only)
-- ---------------------------------------------------------------------------
drop policy if exists session_bookings_select on public.session_bookings;
create policy session_bookings_select on public.session_bookings
  for select to authenticated
  using (
    member_id = auth.uid()
    or public.is_gym_staff(gym_id)
    or public.is_session_trainer(session_id)
  );

-- ---------------------------------------------------------------------------
-- session_waitlists
-- ---------------------------------------------------------------------------
drop policy if exists session_waitlists_select on public.session_waitlists;
create policy session_waitlists_select on public.session_waitlists
  for select to authenticated
  using (member_id = auth.uid() or public.is_gym_staff(gym_id));

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
drop policy if exists payments_select on public.payments;
create policy payments_select on public.payments
  for select to authenticated
  using (member_id = auth.uid() or public.is_gym_staff(gym_id));

-- ---------------------------------------------------------------------------
-- attendance
-- ---------------------------------------------------------------------------
drop policy if exists attendance_select on public.attendance;
create policy attendance_select on public.attendance
  for select to authenticated
  using (
    member_id = auth.uid()
    or public.is_gym_staff(gym_id)
    or public.is_session_trainer(session_id)
  );

drop policy if exists attendance_insert_staff on public.attendance;
create policy attendance_insert_staff on public.attendance
  for insert to authenticated
  with check (public.is_gym_staff(gym_id));

-- ---------------------------------------------------------------------------
-- workout_routines
-- ---------------------------------------------------------------------------
drop policy if exists workout_routines_select on public.workout_routines;
create policy workout_routines_select on public.workout_routines
  for select to authenticated
  using (
    member_id = auth.uid()
    or public.is_gym_staff(gym_id)
    or exists (
      select 1 from public.trainers t
      where t.id = workout_routines.trainer_id and t.user_id = auth.uid()
    )
  );

drop policy if exists workout_routines_write on public.workout_routines;
create policy workout_routines_write on public.workout_routines
  for all to authenticated
  using (
    public.is_gym_admin(gym_id)
    or exists (
      select 1 from public.trainers t
      where t.id = workout_routines.trainer_id and t.user_id = auth.uid()
    )
  )
  with check (
    public.is_gym_admin(gym_id)
    or exists (
      select 1 from public.trainers t
      where t.id = workout_routines.trainer_id and t.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- fitness_progress (members record their own progress)
-- ---------------------------------------------------------------------------
drop policy if exists fitness_progress_select on public.fitness_progress;
create policy fitness_progress_select on public.fitness_progress
  for select to authenticated
  using (member_id = auth.uid() or public.is_gym_staff(gym_id));

drop policy if exists fitness_progress_write_self on public.fitness_progress;
create policy fitness_progress_write_self on public.fitness_progress
  for all to authenticated
  using (member_id = auth.uid())
  with check (member_id = auth.uid() and public.has_gym_access(gym_id));

-- ---------------------------------------------------------------------------
-- notifications
-- ---------------------------------------------------------------------------
drop policy if exists notifications_select_self on public.notifications;
create policy notifications_select_self on public.notifications
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists notifications_update_self on public.notifications;
create policy notifications_update_self on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- audit_logs (read-only for gym admins and platform owners)
-- ---------------------------------------------------------------------------
drop policy if exists audit_logs_select on public.audit_logs;
create policy audit_logs_select on public.audit_logs
  for select to authenticated
  using (public.is_super_admin() or (gym_id is not null and public.is_gym_admin(gym_id)));
