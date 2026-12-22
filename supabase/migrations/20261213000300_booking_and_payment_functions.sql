-- ============================================================================
-- GYMFLOW · 0003 · Booking, waitlist, attendance and payment functions
--
-- Capacity, duplicate and overlap rules live here — server-side and inside a
-- transaction. The client is never trusted for these values.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Derived availability (AVAILABLE / ALMOST_FULL / FULL / CANCELLED)
-- Uses security_invoker so the caller's RLS still applies to both tables.
-- ---------------------------------------------------------------------------
drop view if exists public.session_availability;
create view public.session_availability
with (security_invoker = true)
as
select
  s.id,
  s.gym_id,
  s.branch_id,
  s.trainer_id,
  s.name,
  s.category,
  s.description,
  s.starts_at,
  s.ends_at,
  s.capacity,
  s.difficulty,
  s.room,
  s.status,
  coalesce(b.confirmed_count, 0) as confirmed_count,
  greatest(s.capacity - coalesce(b.confirmed_count, 0), 0) as spots_left,
  case
    when s.status = 'cancelled' then 'cancelled'
    when coalesce(b.confirmed_count, 0) >= s.capacity then 'full'
    when coalesce(b.confirmed_count, 0) >= ceil(s.capacity * 0.8) then 'almost_full'
    else 'available'
  end as availability
from public.workout_sessions s
left join (
  select session_id, count(*)::integer as confirmed_count
  from public.session_bookings
  where status in ('confirmed', 'attended')
  group by session_id
) b on b.session_id = s.id;

grant select on public.session_availability to authenticated;

-- ---------------------------------------------------------------------------
-- book_session
-- Locks the session row, validates membership + overlap, then inserts.
-- Raises SQLSTATE 23505-style business errors as messages the UI maps to copy.
-- ---------------------------------------------------------------------------
create or replace function public.book_session(p_session_id uuid)
returns public.session_bookings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_session   public.workout_sessions;
  v_booking   public.session_bookings;
  v_taken     integer;
  v_overlaps  integer;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '28000';
  end if;

  -- Row lock serialises concurrent booking attempts on this session.
  select * into v_session
  from public.workout_sessions
  where id = p_session_id
  for update;

  if not found then
    raise exception 'SESSION_NOT_FOUND';
  end if;

  if v_session.status <> 'scheduled' then
    raise exception 'SESSION_NOT_BOOKABLE';
  end if;

  if v_session.starts_at <= now() then
    raise exception 'SESSION_STARTED';
  end if;

  if not exists (
    select 1 from public.gym_memberships
    where gym_id = v_session.gym_id and user_id = v_uid and status = 'active'
  ) then
    raise exception 'NOT_GYM_MEMBER';
  end if;

  if not public.has_active_subscription(v_session.gym_id, v_uid) then
    raise exception 'MEMBERSHIP_INACTIVE';
  end if;

  if exists (
    select 1 from public.session_bookings
    where session_id = p_session_id
      and member_id = v_uid
      and status in ('confirmed', 'attended')
  ) then
    raise exception 'ALREADY_BOOKED';
  end if;

  -- No two live bookings may share a time range (within the same gym).
  select count(*) into v_overlaps
  from public.session_bookings b
  join public.workout_sessions s on s.id = b.session_id
  where b.member_id = v_uid
    and b.status in ('confirmed', 'attended')
    and s.gym_id = v_session.gym_id
    and s.id <> p_session_id
    and s.starts_at < v_session.ends_at
    and s.ends_at > v_session.starts_at;

  if v_overlaps > 0 then
    raise exception 'BOOKING_OVERLAP';
  end if;

  select count(*) into v_taken
  from public.session_bookings
  where session_id = p_session_id and status in ('confirmed', 'attended');

  if v_taken >= v_session.capacity then
    raise exception 'SESSION_FULL';
  end if;

  insert into public.session_bookings (gym_id, session_id, member_id, status)
  values (v_session.gym_id, p_session_id, v_uid, 'confirmed')
  on conflict do nothing
  returning * into v_booking;

  if v_booking.id is null then
    raise exception 'ALREADY_BOOKED';
  end if;

  insert into public.notifications (user_id, gym_id, title, body, type, link)
  values (
    v_uid,
    v_session.gym_id,
    'Booking confirmed',
    v_session.name || ' is booked. See you at ' ||
      to_char(v_session.starts_at at time zone 'Africa/Nairobi', 'Dy DD Mon, HH24:MI') || '.',
    'booking',
    '/member/bookings'
  );

  return v_booking;
end;
$$;

-- ---------------------------------------------------------------------------
-- join_waitlist — only when the session is genuinely full
-- ---------------------------------------------------------------------------
create or replace function public.join_waitlist(p_session_id uuid)
returns public.session_waitlists
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid     uuid := auth.uid();
  v_session public.workout_sessions;
  v_taken   integer;
  v_entry   public.session_waitlists;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '28000';
  end if;

  select * into v_session
  from public.workout_sessions
  where id = p_session_id
  for update;

  if not found then
    raise exception 'SESSION_NOT_FOUND';
  end if;
  if v_session.status <> 'scheduled' or v_session.starts_at <= now() then
    raise exception 'SESSION_NOT_BOOKABLE';
  end if;
  if not public.has_active_subscription(v_session.gym_id, v_uid) then
    raise exception 'MEMBERSHIP_INACTIVE';
  end if;
  if exists (
    select 1 from public.session_bookings
    where session_id = p_session_id and member_id = v_uid
      and status in ('confirmed', 'attended')
  ) then
    raise exception 'ALREADY_BOOKED';
  end if;

  select count(*) into v_taken
  from public.session_bookings
  where session_id = p_session_id and status in ('confirmed', 'attended');

  if v_taken < v_session.capacity then
    raise exception 'SESSION_NOT_FULL';
  end if;

  insert into public.session_waitlists (gym_id, session_id, member_id)
  values (v_session.gym_id, p_session_id, v_uid)
  on conflict do nothing
  returning * into v_entry;

  if v_entry.id is null then
    raise exception 'ALREADY_WAITLISTED';
  end if;

  return v_entry;
end;
$$;

-- ---------------------------------------------------------------------------
-- cancel_booking — frees the seat and promotes the oldest waiting member
-- ---------------------------------------------------------------------------
create or replace function public.cancel_booking(p_booking_id uuid)
returns public.session_bookings
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid      uuid := auth.uid();
  v_booking  public.session_bookings;
  v_session  public.workout_sessions;
  v_wait     public.session_waitlists;
  v_promo    public.session_bookings;
  v_taken    integer;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '28000';
  end if;

  select * into v_booking
  from public.session_bookings
  where id = p_booking_id
  for update;

  if not found then
    raise exception 'BOOKING_NOT_FOUND';
  end if;

  if v_booking.member_id <> v_uid and not public.is_gym_staff(v_booking.gym_id) then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if v_booking.status <> 'confirmed' then
    raise exception 'BOOKING_NOT_CANCELLABLE';
  end if;

  select * into v_session
  from public.workout_sessions
  where id = v_booking.session_id
  for update;

  update public.session_bookings
     set status = 'cancelled', cancelled_at = now()
   where id = p_booking_id
   returning * into v_booking;

  insert into public.notifications (user_id, gym_id, title, body, type, link)
  values (
    v_booking.member_id,
    v_booking.gym_id,
    'Booking cancelled',
    'Your booking for ' || coalesce(v_session.name, 'this session') || ' was cancelled.',
    'booking',
    '/member/bookings'
  );

  -- Promote the next eligible waiting member, never exceeding capacity.
  if v_session.id is not null then
    loop
      select * into v_wait
      from public.session_waitlists
      where session_id = v_session.id and status = 'waiting'
      order by created_at
      limit 1
      for update skip locked;

      exit when not found;

      if not public.has_active_subscription(v_session.gym_id, v_wait.member_id) then
        update public.session_waitlists set status = 'expired' where id = v_wait.id;
        continue;
      end if;

      select count(*) into v_taken
      from public.session_bookings
      where session_id = v_session.id and status in ('confirmed', 'attended');

      exit when v_taken >= v_session.capacity;

      v_promo := null;
      insert into public.session_bookings (gym_id, session_id, member_id, status)
      values (v_session.gym_id, v_session.id, v_wait.member_id, 'confirmed')
      on conflict do nothing
      returning * into v_promo;

      if v_promo.id is null then
        update public.session_waitlists set status = 'expired' where id = v_wait.id;
        continue;
      end if;

      update public.session_waitlists
         set status = 'promoted', promoted_at = now()
       where id = v_wait.id;

      insert into public.notifications (user_id, gym_id, title, body, type, link)
      values (
        v_wait.member_id,
        v_session.gym_id,
        'You are off the waitlist',
        'A spot opened for ' || v_session.name || ' and it is now yours.',
        'waitlist',
        '/member/bookings'
      );

      exit;
    end loop;
  end if;

  return v_booking;
end;
$$;

-- ---------------------------------------------------------------------------
-- check_in_member — QR (self) or manual (staff/trainer) attendance
-- ---------------------------------------------------------------------------
create or replace function public.check_in_member(
  p_session_id uuid,
  p_member_id  uuid default null,
  p_method     public.attendance_method default 'manual'
)
returns public.attendance
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid       uuid := auth.uid();
  v_member    uuid := coalesce(p_member_id, auth.uid());
  v_session   public.workout_sessions;
  v_booking   public.session_bookings;
  v_attendance public.attendance;
begin
  if v_uid is null then
    raise exception 'AUTH_REQUIRED' using errcode = '28000';
  end if;

  select * into v_session
  from public.workout_sessions
  where id = p_session_id;

  if not found then
    raise exception 'SESSION_NOT_FOUND';
  end if;

  if v_member <> v_uid then
    if not (public.is_gym_staff(v_session.gym_id) or public.is_session_trainer(p_session_id)) then
      raise exception 'FORBIDDEN' using errcode = '42501';
    end if;
  elsif p_method <> 'qr' then
    raise exception 'SELF_CHECKIN_REQUIRES_QR';
  end if;

  if v_session.starts_at > now() + interval '60 minutes' then
    raise exception 'CHECKIN_TOO_EARLY';
  end if;

  select * into v_booking
  from public.session_bookings
  where session_id = p_session_id
    and member_id = v_member
    and status in ('confirmed', 'attended')
  order by booked_at desc
  limit 1;

  if not found then
    raise exception 'NO_ACTIVE_BOOKING';
  end if;

  insert into public.attendance (gym_id, session_id, member_id, booking_id, method, checked_in_by)
  values (v_session.gym_id, p_session_id, v_member, v_booking.id, p_method, v_uid)
  on conflict (session_id, member_id) do nothing
  returning * into v_attendance;

  if v_attendance.id is null then
    raise exception 'ALREADY_CHECKED_IN';
  end if;

  update public.session_bookings
     set status = 'attended', attended_at = now()
   where id = v_booking.id and status = 'confirmed';

  return v_attendance;
end;
$$;

-- ---------------------------------------------------------------------------
-- finalize_payment — the ONLY way a membership is activated.
-- Idempotent: a payment can move out of 'pending' exactly once, so duplicate
-- provider callbacks can never double-activate a subscription.
-- Service-role only; never callable by anon/authenticated clients.
-- ---------------------------------------------------------------------------
create or replace function public.finalize_payment(
  p_payment_id         uuid,
  p_status             public.payment_status,
  p_provider_reference text default null,
  p_receipt            text default null,
  p_failure_reason     text default null
)
returns public.payments
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_payment public.payments;
  v_plan    public.membership_plans;
  v_sub     public.member_subscriptions;
  v_start   date;
begin
  select * into v_payment
  from public.payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'PAYMENT_NOT_FOUND';
  end if;

  -- Already resolved: return the stored row untouched (idempotent replay).
  if v_payment.status <> 'pending' then
    return v_payment;
  end if;

  if p_status = 'successful' then
    if v_payment.plan_id is null then
      raise exception 'PAYMENT_PLAN_MISSING';
    end if;

    select * into v_plan from public.membership_plans where id = v_payment.plan_id;
    if not found then
      raise exception 'PLAN_NOT_FOUND';
    end if;

    v_start := current_date;

    -- Renewal: extend the furthest active subscription instead of overlapping.
    select * into v_sub
    from public.member_subscriptions
    where member_id = v_payment.member_id
      and gym_id = v_payment.gym_id
      and status = 'active'
      and ends_on >= current_date
    order by ends_on desc
    limit 1;

    if found then
      v_start := v_sub.ends_on + 1;
    end if;

    insert into public.member_subscriptions (gym_id, member_id, plan_id, status, starts_on, ends_on)
    values (
      v_payment.gym_id,
      v_payment.member_id,
      v_plan.id,
      'active',
      v_start,
      v_start + (v_plan.duration_days - 1)
    )
    returning * into v_sub;
  end if;

  update public.payments
     set status             = p_status,
         provider_reference = coalesce(p_provider_reference, provider_reference),
         mpesa_receipt      = coalesce(p_receipt, mpesa_receipt),
         failure_reason     = coalesce(p_failure_reason, failure_reason),
         subscription_id    = case when p_status = 'successful' then v_sub.id else subscription_id end,
         completed_at       = now()
   where id = p_payment_id
     and status = 'pending'
  returning * into v_payment;

  if v_payment.id is null then
    -- Lost a race with another callback: re-read the settled row.
    select * into v_payment from public.payments where id = p_payment_id;
    return v_payment;
  end if;

  insert into public.notifications (user_id, gym_id, title, body, type, link)
  values (
    v_payment.member_id,
    v_payment.gym_id,
    case
      when p_status = 'successful' then 'Membership activated'
      when p_status = 'failed' then 'Payment failed'
      else 'Payment ' || p_status::text
    end,
    case
      when p_status = 'successful' then 'Your ' || coalesce(v_plan.name, 'membership') ||
        ' is active until ' || to_char(v_sub.ends_on, 'DD Mon YYYY') || '.'
      when p_status = 'failed' then 'Your payment was not completed. No membership was activated.'
      else 'Payment status updated to ' || p_status::text || '.'
    end,
    'payment',
    '/member/payments'
  );

  insert into public.audit_logs (gym_id, actor_id, action, entity, entity_id, metadata)
  values (
    v_payment.gym_id,
    v_payment.member_id,
    'payment.' || p_status::text,
    'payments',
    v_payment.id,
    jsonb_build_object(
      'amount_kes', v_payment.amount_kes,
      'provider', v_payment.provider,
      'is_demo', v_payment.is_demo,
      'reference', v_payment.provider_reference
    )
  );

  return v_payment;
end;
$$;

-- ---------------------------------------------------------------------------
-- Execution privileges
-- ---------------------------------------------------------------------------
revoke all on function public.book_session(uuid) from public, anon;
grant execute on function public.book_session(uuid) to authenticated;

revoke all on function public.join_waitlist(uuid) from public, anon;
grant execute on function public.join_waitlist(uuid) to authenticated;

revoke all on function public.cancel_booking(uuid) from public, anon;
grant execute on function public.cancel_booking(uuid) to authenticated;

revoke all on function public.check_in_member(uuid, uuid, public.attendance_method) from public, anon;
grant execute on function public.check_in_member(uuid, uuid, public.attendance_method) to authenticated;

-- Payment settlement must never be reachable with an anon or user JWT.
revoke all on function public.finalize_payment(uuid, public.payment_status, text, text, text)
  from public, anon, authenticated;
grant execute on function public.finalize_payment(uuid, public.payment_status, text, text, text)
  to service_role;

revoke all on function public.expire_stale_subscriptions() from public, anon, authenticated;
grant execute on function public.expire_stale_subscriptions() to service_role;
