# GYMFLOW · skills.md

Engineering standards for this repository. Read this before adding a feature.

---

## 1. Product rules

- Multi-tenant: one deployment, many gyms, hard data isolation.
- Kenya-first: KES amounts are integers (`price_kes`, `amount_kes`), never floats.
  Timestamps are `timestamptz`; display in `Africa/Nairobi`.
- Four roles: `super_admin`, `gym_admin`, `trainer`, `member`.
- Never claim a feature works when it is stubbed. Label demo/sample content
  explicitly in the UI and in code comments.

## 2. Architecture

- Next.js App Router. Server Components by default; `"use client"` only for
  interactivity (menus, forms, charts).
- Data reads that depend on the signed-in user happen in Server Components or
  Server Actions using `lib/supabase/server.ts`.
- Mutations are Server Actions or route handlers. No direct table writes from
  Client Components for anything sensitive.
- Three clients, never mixed:
  - `lib/supabase/client.ts` → browser, anon key.
  - `lib/supabase/server.ts#createClient` → server, user JWT, RLS applies.
  - `lib/supabase/server.ts#createAdminClient` → service role, bypasses RLS.
    Allowed only for payment settlement, webhooks and privileged admin actions,
    and only after an explicit server-side authorization check.
- Never import a service-role client into a file that can be bundled for the
  browser.

## 3. Security rules (non-negotiable)

1. `SUPABASE_SERVICE_ROLE_KEY` and all `MPESA_*` values are server-only.
2. Never trust `role`, `gym_id`, `status`, `amount_kes` or `capacity` from the
   client. Re-read them from the database inside the request.
3. Authorization is enforced at the database layer with RLS **and** in the
   server action. Hiding a button is not authorization.
4. Payment status only changes through `finalize_payment()` (service role).
   Never set `payments.status = 'successful'` from a client-writable path.
5. Capacity, duplicate bookings and overlaps are decided by `book_session()`.
   Do not add a frontend-only "is it full?" guard as the source of truth.
6. Validate every input with Zod at the server boundary. Sanitize before render;
   never inject user HTML (`dangerouslySetInnerHTML` is banned).
7. Rate-limit sensitive endpoints (auth, payment initiation, booking). Store
   counters in Postgres or Upstash; no in-memory maps on serverless.
8. Errors returned to clients are generic. Log details server-side. Never leak
   SQL, keys or stack traces.
9. Every privileged mutation writes to `audit_logs`.
10. New tables must `enable row level security` in the same migration that
    creates them.

## 4. Database conventions

- UUID primary keys (`gen_random_uuid()`), never sequential IDs.
- `created_at`/`updated_at` on mutable tables; `updated_at` is set by the
  `set_updated_at` trigger.
- Every gym-owned table has `gym_id uuid not null references gyms(id) on delete cascade`
  and an index that starts with `gym_id` for the common query shape.
- Constraints express business rules (`check (ends_at > starts_at)`,
  `unique (gym_id, name)`), not just types.
- Enum types for closed sets (`payment_status`, `booking_status`, …).
- RLS helper functions are `SECURITY DEFINER` with `set search_path = public, pg_temp`
  to prevent policy recursion and search-path attacks.
- Partial unique indexes protect live state, e.g. one confirmed booking per
  member per session, one waiting entry per member per session.
- Migrations are append-only. Fix forward with a new migration; never edit an
  applied one.

## 5. TypeScript conventions

- `strict` is on. No `any` in application code; use `unknown` + Zod narrowing.
- Prefer `type` over `interface` unless declaration merging is needed.
- Server Actions return a discriminated result:
  `{ ok: true; data } | { ok: false; error: string }` — never throw raw errors
  to the UI.
- Domain vocabulary is shared: `user_role`, `payment_status`, `booking_status`
  map 1:1 to the database enums in `lib/types`.
- No default exports except Next.js pages/layouts, which require them.

## 6. UI guidelines

- Design tokens only from `app/globals.css` (`bg-canvas`, `bg-surface`,
  `text-fg`, `text-fg-muted`, `text-lime`, `border-line`). No raw hex values in
  components.
- Accent lime (`#c9ff4d`) is for primary actions and live state, never large
  background fills.
- Rounded cards (`rounded-[var(--radius-card)]`), 1px `border-line` outlines,
  soft shadows. Prefer borders over heavy shadows.
- Every interactive element needs a visible focus state and an accessible name.
- Contrast: body text on `--color-canvas` must meet WCAG AA (4.5:1). Muted text
  is for secondary information only.
- States are mandatory: loading skeleton, empty state, error state, success
  feedback, confirmation dialog for destructive actions.
- Mobile-first: stacked cards, touch targets ≥ 44px, tables scroll horizontally
  or collapse into cards.
- Never hardcode dashboard numbers. If a metric is not live, remove it or label
  it as sample.

## 7. Testing expectations

- Pure functions (pricing, availability mapping, validators) get unit tests.
- Booking and payment invariants are tested against the database:
  concurrent booking, last slot, duplicate booking, overlap, waitlist promotion,
  duplicate payment callback.
- Tenant isolation is tested with two gyms and three users.
- A feature is not "done" because the page renders; the mutation must be
  verified server-side.

## 8. Definition of done

- Builds with `npm run build` and types with `npm run typecheck`.
- RLS covers new tables; no service-role key in client bundles.
- Demo or sample data is labelled as such.
- Docs updated (`README.md`, `skills.md`, `docs/*`) when behaviour changes.
