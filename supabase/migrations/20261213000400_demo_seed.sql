-- ============================================================================
-- GYMFLOW · 0004 · Demo catalogue data (OPTIONAL)
--
-- Seeds ONE approved demo gym with branches, plans, trainers and a week of
-- sessions so the UI has realistic data. It does NOT create auth users; run
-- `npm run seed:demo` afterwards to provision the four demo accounts.
--
-- Safe to re-run: every insert is guarded.
-- ============================================================================

do $$
declare
  v_gym      uuid;
  v_branch   uuid;
  v_trainer1 uuid;
  v_trainer2 uuid;
  v_plan_mon uuid;
  d          integer;
begin
  -- Gym ---------------------------------------------------------------------
  insert into public.gyms (slug, name, description, address, city, county, phone, email, status, operating_hours, amenities)
  values (
    'ironhouse-kilimani',
    'IronHouse Strength Club',
    'Strength-first training floor with Olympic lifting platforms, a sled track and coached small-group sessions in the heart of Kilimani.',
    'Kindaruma Road, Kilimani',
    'Nairobi',
    'Nairobi',
    '+254712000111',
    'hello@ironhouse.demo',
    'active',
    '{"mon_fri": "05:00-22:00", "sat": "06:00-20:00", "sun": "08:00-14:00"}'::jsonb,
    array['Olympic platforms', 'Sauna', 'Free parking', 'Locker rooms']
  )
  on conflict (slug) do update set name = excluded.name
  returning id into v_gym;

  select id into v_branch from public.gym_branches where gym_id = v_gym order by is_primary desc limit 1;

  -- Membership plans --------------------------------------------------------
  insert into public.membership_plans (gym_id, name, description, price_kes, duration_days, benefits)
  values
    (v_gym, 'Weekly Pass', 'Short-term access for visitors and travel weeks.', 1200, 7,
      array['Full gym floor access', '2 group classes']),
    (v_gym, 'Monthly Standard', 'The default membership for regular members.', 3500, 30,
      array['Unlimited floor access', '8 group classes', '1 trainer check-in', 'Progress tracking']),
    (v_gym, 'Quarterly Pro', 'Best value for committed training blocks.', 9500, 90,
      array['Unlimited floor access', 'Unlimited classes', 'Personalised routine', '2 PT sessions']),
    (v_gym, 'Annual Elite', 'Year-round access with priority booking.', 34000, 365,
      array['Everything in Quarterly', 'Free guest passes', 'Priority booking', 'Body composition reviews'])
  on conflict (gym_id, name) do nothing;

  select id into v_plan_mon from public.membership_plans where gym_id = v_gym and name = 'Monthly Standard';

  -- Trainers (no auth user yet; seed:demo links them) ------------------------
  insert into public.trainers (gym_id, full_name, email, phone, specialization, bio, is_active)
  values
    (v_gym, 'Amina Kariuki', 'amina@ironhouse.demo', '+254712000112', 'HIIT & Conditioning',
     'Former national sprinter. Runs the 06:00 conditioning block and coaches kettlebell technique.', true)
  on conflict (gym_id, user_id) do nothing;
  select id into v_trainer1 from public.trainers where gym_id = v_gym and full_name = 'Amina Kariuki' limit 1;

  insert into public.trainers (gym_id, full_name, email, phone, specialization, bio, is_active)
  values
    (v_gym, 'Brian Otieno', 'brian@ironhouse.demo', '+254712000113', 'Strength & Powerlifting',
     'IPF-certified coach focused on squat, bench and deadlift progression for beginners.', true)
  on conflict (gym_id, user_id) do nothing;
  select id into v_trainer2 from public.trainers where gym_id = v_gym and full_name = 'Brian Otieno' limit 1;

  -- A week of sessions starting tomorrow --------------------------------
  for d in 1..7 loop
    insert into public.workout_sessions (gym_id, branch_id, trainer_id, name, category, description, starts_at, ends_at, capacity, difficulty, room)
    values
      (v_gym, v_branch, v_trainer1, 'Sunrise HIIT', 'HIIT',
       '45 minutes of intervals on the turf. Bring water and a towel.',
       date_trunc('day', now()) + (d || ' days')::interval + interval '6 hours',
       date_trunc('day', now()) + (d || ' days')::interval + interval '6 hours 45 minutes',
       20, 'intermediate', 'Turf Zone'),
      (v_gym, v_branch, v_trainer2, 'Strength Foundations', 'Strength Training',
       'Coached barbell basics: squat, press, deadlift. Suitable for first-timers.',
       date_trunc('day', now()) + (d || ' days')::interval + interval '7 hours 15 minutes',
       date_trunc('day', now()) + (d || ' days')::interval + interval '8 hours 15 minutes',
       12, 'beginner', 'Platform A'),
      (v_gym, v_branch, v_trainer1, 'Evening Spin', 'Spin Class',
       'Beat-driven indoor cycling block. Shoes available at reception.',
       date_trunc('day', now()) + (d || ' days')::interval + interval '18 hours 30 minutes',
       date_trunc('day', now()) + (d || ' days')::interval + interval '19 hours 15 minutes',
       16, 'all_levels', 'Studio 2');
  end loop;

  raise notice 'Demo gym seeded: %', v_gym;
end
$$;
