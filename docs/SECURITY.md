# Security checklist

Legend: **[x]** implemented in this repository · **[ ]** required before public
launch.

## Authentication

- [x] Supabase Auth, email + password, sessions in httpOnly cookies via `@supabase/ssr`.
- [ ] Email confirmation enabled in Supabase Auth settings.
- [ ] Password policy: min 10 chars, breached-password protection on.
- [ ] Password recovery flow + redirect allowlist configured.
- [ ] Session refresh middleware (`middleware.ts`) on every app route.
- [ ] MFA available for gym admins and super admins.

## Authorization

- [x] RLS enabled on all 16 tables, default deny.
- [x] `SECURITY DEFINER` helpers scoped with `set search_path = public, pg_temp`.
- [x] `profiles.role` changes blocked by trigger unless super admin/service role.
- [x] Public sign-up can only create role `member` (trigger, not client input).
- [x] Gym staff can only read members who share an active gym membership.
- [ ] Server actions re-check role before every privileged mutation.
- [ ] Route groups guarded by role-aware layout + middleware redirect.

## Tenant isolation

- [x] `gym_id` on every tenant-owned table, `on delete cascade`.
- [x] Composite indexes leading with `gym_id`.
- [ ] Automated test: Gym A user cannot select Gym B rows (all tables).
- [ ] Automated test: trainer cannot read another gym's sessions.
- [x] No cross-tenant join without an explicit `gym_id` predicate.

## Booking integrity

- [x] Capacity checked inside `book_session()` under `FOR UPDATE`.
- [x] Partial unique index prevents duplicate live bookings.
- [x] Overlap detection prevents double-booking a member.
- [x] Waitlist promotion re-checks capacity in the same transaction.
- [ ] Load test: 50 concurrent requests for the last slot → exactly 1 success.

## Payments

- [x] Payment status transitions only through `finalize_payment()`.
- [x] `finalize_payment` execution revoked from `anon`/`authenticated`.
- [x] Unique `(provider, provider_reference)` index for idempotency.
- [x] Amount re-read from the plan server-side; client amount ignored.
- [x] Every settlement written to `audit_logs`.
- [ ] Callback IP allowlist + signature/shape validation (Daraja stage).
- [ ] Query Status confirmation before settlement (Daraja stage).
- [ ] Refund workflow with a second approver.

## Input & output

- [x] Database `CHECK` constraints on lengths, ranges, dates and phone format.
- [ ] Zod schemas on every Server Action and route handler.
- [x] No `dangerouslySetInnerHTML` anywhere in the codebase.
- [ ] File upload validation (type, size, MIME) for gym logos and avatars.

## Secrets & infrastructure

- [x] All credentials in env vars; `.env.local` git-ignored.
- [x] Service-role key never referenced in client components.
- [ ] Vercel env vars set per environment; production keys separate from local.
- [ ] Secret rotation runbook documented.
- [ ] Supabase project: PITR backups enabled, restore drill performed quarterly.

## Abuse & operations

- [ ] Rate limiting on `/login`, `/register`, payment initiation, booking RPC.
- [ ] CAPTCHA or equivalent on public registration.
- [x] Audit log table + indexes for actor and gym queries.
- [ ] Error monitoring (Sentry) with PII scrubbing.
- [ ] Generic client-facing errors; detailed server logs only.
- [ ] Dependency audit in CI (`npm audit --omit=dev`).

## Data protection (Kenya DPA 2019)

- [ ] Privacy policy and terms published.
- [ ] Lawful basis recorded for member phone numbers.
- [ ] Data export and deletion path per member.
- [ ] Retention policy for payment and attendance records (7 years for financial).
