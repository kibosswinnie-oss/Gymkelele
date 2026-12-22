# GYMFLOW

**Your Gym. Your Schedule. Your Progress.**

A multi-tenant gym management and membership booking platform for the Kenyan
market. Each gym runs an isolated workspace for members, trainers, membership
plans, class sessions, attendance and M-Pesa payments.

- **Currency:** KES · **Timezone:** Africa/Nairobi · **Primary payment rail:** M-Pesa
- **Stack:** Next.js 16 (App Router) · TypeScript · Tailwind CSS v4 · Supabase
  (Postgres, Auth, RLS, Storage) · Lucide · Recharts
- **Deployment target:** Vercel

---

## Current status

| Area | State |
| --- | --- |
| Public marketing site (`/`, `/gyms`, `/pricing`) | **Built** — `/gyms` still sample-labelled until live gyms are approved |
| Database schema + RLS + booking/payment functions | **Built** — 5 migrations (0005 = Phase 1 fixes). **Not yet applied to a Supabase project** |
| Design system (tokens, buttons, cards, header/footer) | **Built** |
| Authentication, route protection, role redirects | **Built** — Next 16 `proxy.ts`, login/register/forgot/reset/callback, role layouts |
| Four role dashboards + app shell | **Built** — live queries with honest empty states when DB not configured |
| Booking UI on RPCs + DEMO payments | **Built** — needs applied DB + `.env.local` to exercise end-to-end |
| Live Daraja M-Pesa | **Adapter prepared, not active** — `lib/payments/mpesa.ts` fails safely without credentials |
| QR check-in | **Future** — manual trainer attendance shipped; secure QR tokens not yet implemented |

Nothing in the marketing site pretends to be live data: the gym directory and
testimonials are explicitly labelled sample content, and payments are labelled
DEMO.

---

## Architecture

```
Browser ──► Next.js App Router (Server Components + Server Actions)
              │  └─ middleware.ts refreshes the Supabase session cookie
              │
              ├─► Supabase (anon key + user JWT)  ── RLS enforced
              │     reads: gyms, plans, sessions, bookings, payments (own rows)
              │
              └─► Supabase (service role, server only)
                    payments: create pending intent, verify provider result
                    admin ops: gym approval, user provisioning
```

**Key rule:** the browser never receives the service-role key, and never decides
capacity, price, role or payment status. Those are re-derived in Postgres.

### Multi-tenancy

- `gyms` is the tenant root; every owned table carries `gym_id`.
- `gym_memberships` links a user to a gym with a gym-scoped role
  (`gym_admin` | `trainer` | `member`).
- `profiles.role` is the **platform** role and only holds `super_admin` for
  GYMFLOW staff. Public sign-up can only produce `member` (trigger-enforced).
- RLS helpers (`is_gym_admin`, `is_gym_staff`, `has_gym_access`,
  `shares_gym_with`) are `SECURITY DEFINER` so policies never recurse.

### Booking correctness

`book_session(session_id)` runs in one transaction:

1. `SELECT … FOR UPDATE` on the session row (serialises concurrent attempts).
2. Rejects cancelled/started sessions.
3. Requires an active paid subscription (not just a gym link).
4. Rejects duplicate live bookings (partial unique index as backstop).
5. Rejects overlapping sessions for the same member.
6. Counts live bookings against `capacity` before inserting.

`cancel_booking` then promotes the oldest waitlisted member inside the same
transaction, re-checking capacity, and notifies them.

### Payment correctness

`finalize_payment(...)` is **service-role only** and idempotent: a payment may
leave `pending` exactly once, so duplicate callbacks cannot double-activate a
membership. A subscription is only ever created inside that function, after a
verified `successful` result.

---

## Project structure

```
app/
  layout.tsx                     root layout, metadata, fonts
  page.tsx                       landing page
  globals.css                    design tokens (dark charcoal + electric lime)
  gyms/page.tsx                  public gym directory (sample data)
  pricing/page.tsx               example member plans + platform tiers
components/
  marketing/site-header.tsx      responsive nav + mobile menu
  marketing/site-footer.tsx
  ui/button.tsx                  button styles shared by <button> and <Link>
  ui/card.tsx                    Card, Badge, SectionHeading primitives
lib/
  cn.ts  site.ts  pricing.ts  demo-content.ts
  env.ts                         safe env access (no throw at import)
  supabase/client.ts             browser client (anon key)
  supabase/server.ts             server + service-role clients
supabase/migrations/
  20261213000100_core_schema.sql
  20261213000200_roles_and_rls.sql
  20261213000300_booking_and_payment_functions.sql
  20261213000400_demo_seed.sql
scripts/seed-demo.mjs            demo auth users + role links
docs/PAYMENTS.md  docs/SECURITY.md
skills.md                        engineering standards for this repo
```

---

## Setup

### 1. Install

```bash
npm install
```

### 2. Create the Supabase project

1. Create a project at <https://supabase.com/dashboard> (region: closest to Kenya,
   e.g. `eu-central-1`).
2. Copy **Project URL**, **anon key** and **service_role key** from
   *Project Settings → API*.

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY`. Leave `PAYMENTS_PROVIDER=demo`.

### 4. Apply the migrations

With the Supabase CLI:

```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

Or open **SQL Editor** and run these files in order:

1. `20261213000100_core_schema.sql`
2. `20261213000200_roles_and_rls.sql`
3. `20261213000300_booking_and_payment_functions.sql`
4. `20261213000400_demo_seed.sql` (optional demo catalogue)

### 5. Provision demo accounts (optional)

```bash
npm run seed:demo
```

Creates:

| Account | Password | Access |
| --- | --- | --- |
| `super@gymflow.demo` | `Gymflow#2026` | super admin |
| `admin@ironhouse.demo` | `Gymflow#2026` | gym admin @ IronHouse |
| `trainer@ironhouse.demo` | `Gymflow#2026` | trainer @ IronHouse |
| `member@ironhouse.demo` | `Gymflow#2026` | member with active plan |
| `member2@ironhouse.demo` | `Gymflow#2026` | member with weekly plan |

> Change these before deploying anywhere public.

### 6. Run

```bash
npm run dev      # http://localhost:3000
npm run build    # production build
npm run typecheck
```

---

## Security model (summary)

- Supabase Auth for sessions; cookies handled by `@supabase/ssr`.
- Every tenant table has RLS enabled with default-deny.
- Role checks exist in three layers: UI, server actions, database.
- `profiles.role` changes are blocked by trigger unless performed by a super
  admin or the service role.
- Payment settlement is revoked from `anon` and `authenticated`.
- Capacity and duplicates are enforced by constraint + transaction, never by
  the client.
- Full checklist: [`docs/SECURITY.md`](docs/SECURITY.md).

## Payments

See [`docs/PAYMENTS.md`](docs/PAYMENTS.md). The DEMO provider is a real,
server-verified state machine — it just settles with a simulated result instead
of calling Safaricom. **No demo transaction is a real M-Pesa payment.**

## Deployment

1. Push the repo to GitHub.
2. Import into Vercel, framework preset **Next.js**.
3. Add the same environment variables in *Project Settings → Environment
   Variables* (service-role key as a **server-only** secret, never `NEXT_PUBLIC_`).
4. Set `NEXT_PUBLIC_APP_URL` and `MPESA_CALLBACK_URL` to the deployment domain.
5. Run the migrations against your production Supabase project before the first
   deploy.
6. In Supabase *Authentication → URL Configuration*, add the Vercel domain to
   **Site URL** and **Redirect URLs**.## Roadmap

1. Apply migrations 0001–0005 to a Supabase project, set `.env.local`, run `npm run seed:demo`, and verify the five demo logins.
2. Exercise the money paths against the live DB: DEMO purchase → subscription active; booking → waitlist promotion; trainer check-in.
3. Secure QR check-in (unpredictable expiring tokens), realtime notifications, Recharts analytics.
4. Daraja STK Push behind `PAYMENTS_PROVIDER=mpesa` once sandbox credentials exist.
