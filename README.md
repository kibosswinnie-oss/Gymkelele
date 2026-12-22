# GYMFLOW

**Your Gym. Your Schedule. Your Progress.**

Gym management and membership booking for Kenyan gyms. Members book classes and
pay by M-Pesa. Admins manage plans, sessions, trainers and payments.

The project has **two separate applications** and **one database**:

| Part | Folder | Stack | Port |
| --- | --- | --- | --- |
| Frontend (SPA) | `frontend/` | React 19, Vite, Tailwind CSS v4, React Router | 5173 |
| Backend (REST API) | `backend/` | Node.js, Express 5, Prisma, PostgreSQL | 4000 |

Each part has its own `package.json`, its own dependencies and its own
environment file. The frontend never touches the database.

---

## 1. Project structure

```
gymflow/
├── frontend/
│   ├── package.json
│   ├── index.html                 # HTML shell and page metadata
│   ├── vite.config.ts             # "/api" proxy to the backend in development
│   ├── .env.example               # VITE_API_URL only (public values)
│   ├── public/                    # images, favicon (served as-is)
│   └── src/
│       ├── main.tsx               # React entry: router + auth provider
│       ├── App.tsx                # all routes
│       ├── assets/                # source images and icons
│       ├── styles/globals.css     # Tailwind entry, design tokens, animations
│       ├── pages/                 # home, pricing, gyms, login, register, member/*
│       ├── components/
│       │   ├── ui/                # Button, Card, Form fields, Img
│       │   ├── marketing/         # site header, footer, mock product UI, Reveal
│       │   └── app/               # signed-in shell, route guard
│       ├── lib/                   # api client, auth context, formatting, hooks
│       └── types/                 # API response types
│
├── backend/
│   ├── package.json
│   ├── .env.example               # every secret the API needs
│   ├── prisma/
│   │   ├── schema.prisma          # database models
│   │   └── seed.ts                # demo accounts, gym, plans, sessions
│   └── src/
│       ├── server.ts              # starts the HTTP server
│       ├── app.ts                 # Express setup: helmet, CORS, routes, errors
│       ├── config/                # env validation, Prisma client
│       ├── routes/                # URL definitions per area
│       ├── controllers/           # read the request, call a service, send JSON
│       ├── services/              # business rules (auth, booking, payment)
│       ├── models/                # data access per entity (user, gym, plan, ...)
│       ├── middleware/            # auth, role guards, validation, errors, limits
│       ├── validators/            # Zod schemas for request bodies
│       ├── payments/              # demo provider + M-Pesa Daraja adapter
│       └── utils/                 # tokens, passwords, error classes
│
├── docs/                          # security, payments and old-architecture notes
└── package.json                   # the old Next.js app (still present, see §8)
```

### Why this split

- **Frontend**: one job — show data and send requests. No SQL, no secrets.
- **Backend**: one job — enforce rules and talk to the database. It decides
  prices, roles, capacity and payment status.
- **Database**: only the backend can reach it.

---

## 2. Requirements

- Node.js 20 or newer (tested on Node 26)
- PostgreSQL 14 or newer, **or** a Supabase project
- npm

No Postgres installed? The backend includes a development helper that downloads
and runs a local Postgres (see step 3b).

---

## 3. Install

### 3a. Backend

```bash
cd backend
npm install
cp .env.example .env          # Windows: copy .env.example .env
```

Open `.env` and set at least:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/gymflow?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:5432/gymflow?schema=public
JWT_ACCESS_SECRET=<long random string>
JWT_REFRESH_SECRET=<different long random string>
```

Create the secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the tables and demo data:

```bash
npx prisma generate
npm run db:push
npm run db:seed
```

Start the API:

```bash
npm run dev
```

Check it: <http://localhost:4000/api/health> must return `"database":"up"`.

### 3b. No Postgres installed?

```bash
cd backend
npm run db:local        # starts a local Postgres on port 5433
```

In a second terminal, set the port in `.env`:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5433/gymflow?schema=public
DIRECT_URL=postgresql://postgres:postgres@localhost:5433/gymflow?schema=public
```

Then run `npx prisma db push` and `npm run db:seed`. Data is stored in
`backend/.pgdata` (not committed).

### 3c. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. In development, Vite forwards `/api` to
`http://localhost:4000`, so the login cookie stays on one origin. No `.env` file
is needed for local work.

### Demo accounts (created by `npm run db:seed`)

| Email | Password | Role |
| --- | --- | --- |
| member@gymflow.test | Gymflow#2026 | member |
| admin@gymflow.test | Gymflow#2026 | gym admin |
| super@gymflow.test | Gymflow#2026 | platform admin |

---

## 4. Environment variables

### `backend/.env` (server only — never commit)

| Name | Purpose |
| --- | --- |
| `PORT` | API port, default 4000 |
| `CORS_ORIGIN` | Allowed frontend origins, comma separated |
| `DATABASE_URL` | PostgreSQL connection string (pooled) |
| `DIRECT_URL` | Direct connection string, used by migrations |
| `JWT_ACCESS_SECRET` | Signs 15-minute access tokens |
| `JWT_REFRESH_SECRET` | Signs long-lived refresh tokens |
| `ACCESS_TOKEN_TTL` | Access token lifetime, default `15m` |
| `REFRESH_TOKEN_DAYS` | Refresh token lifetime, default 30 |
| `COOKIE_SECURE` | `true` behind HTTPS |
| `PAYMENTS_PROVIDER` | `demo` or `mpesa` |
| `DEMO_PAYMENT_LATENCY_MS` | Simulated provider delay |
| `MPESA_*` | Safaricom Daraja credentials (blank until issued) |
| `DEMO_PASSWORD` | Password used by the seeder |

### `frontend/.env` (public — only `VITE_` values reach the browser)

| Name | Purpose |
| --- | --- |
| `VITE_API_URL` | API base URL for the production build |
| `API_PROXY_TARGET` | Where Vite forwards `/api` in development |

---

## 5. API endpoints

All responses are `{ "data": ... }` on success and
`{ "error": { "code", "message", "details" } }` on failure.

### Public

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| GET | `/api/gyms` | Active gyms (`?q=&city=&page=&pageSize=`) |
| GET | `/api/gyms/:slug` | One gym with plans, trainers and upcoming sessions |
| GET | `/api/gyms/:gymId/plans` | Active plans for a gym |
| GET | `/api/gyms/:gymId/sessions` | Upcoming sessions with spots left |

### Authentication

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Create a member account |
| POST | `/api/auth/login` | Sign in, sets the refresh cookie |
| POST | `/api/auth/refresh` | New access token from the cookie |
| POST | `/api/auth/logout` | Revoke the session |
| GET | `/api/auth/me` | Current account and gym memberships |
| PATCH | `/api/auth/me` | Update name and phone |
| POST | `/api/auth/change-password` | Change password, signs out all devices |

### Member (needs `Authorization: Bearer <token>`)

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/member/dashboard` | Bookings, membership, payments, progress |
| GET | `/api/member/bookings` | My bookings |
| POST | `/api/member/bookings` | Book a session `{ sessionId }` |
| DELETE | `/api/member/bookings/:id` | Cancel a booking |
| POST | `/api/member/waitlist/:sessionId` | Join a waitlist |
| GET | `/api/member/subscriptions` | My memberships |
| GET | `/api/member/progress` | Progress log |
| POST | `/api/member/progress` | Add today's progress |
| GET | `/api/member/payments` | My payment history |
| POST | `/api/payments` | Start a plan payment `{ planId, phone }` |
| GET | `/api/payments/:id` | One payment |

### Gym staff

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/gyms` | Create a gym (caller becomes gym admin) |
| PATCH | `/api/gyms/:gymId` | Update gym details |
| POST | `/api/gyms/:gymId/plans` | Create a plan |
| PATCH | `/api/gyms/:gymId/plans/:planId` | Update a plan |
| POST | `/api/gyms/:gymId/sessions` | Create a session |
| POST | `/api/gyms/:gymId/sessions/:id/cancel` | Cancel a session |
| GET | `/api/admin/gyms/:gymId/dashboard` | Gym totals |
| GET | `/api/admin/gyms/:gymId/members` | Member list |
| GET | `/api/admin/gyms/:gymId/payments` | Gym payments |
| GET | `/api/admin/gyms/:gymId/sessions` | Sessions with rosters |
| GET/POST | `/api/admin/gyms/:gymId/trainers` | List or create trainers |

---

## 6. Security

- **Secrets stay on the server.** Only `VITE_*` values are built into the frontend.
- **Passwords** are hashed with bcrypt (12 rounds). Hashes never leave the API.
- **Two tokens.** A 15-minute access token is kept in memory. A 30-day refresh
  token is an `httpOnly` cookie that JavaScript cannot read, stored in the
  database only as a SHA-256 hash and rotated on every refresh.
- **Roles are never taken from the request.** Public sign-up always creates a
  `member`. Gym access is checked against `gym_memberships` on every write.
- **Prices and capacity come from the database**, not the browser.
- **Validation**: every body and query string is parsed with Zod.
- **Errors**: one handler returns a stable shape and hides stack traces and
  database details in production.
- **Rate limits** on login, register and the whole API. Helmet sets security
  headers. CORS allows only the origins in `CORS_ORIGIN`.

---

## 7. Test the flow

1. API check: `curl http://localhost:4000/api/health` → `"database":"up"`.
2. Open <http://localhost:5173>, then **Log in** with `member@gymflow.test` /
   `Gymflow#2026`. You should land on `/member/dashboard`.
3. **Bookings** → choose *Demo Strength Studio* → **Book spot**.
4. **Memberships** → choose a plan → enter `254712345678` → **Pay with M-Pesa**.
   The DEMO provider returns a receipt and the membership turns active.
5. **Payments** shows the record, labelled `DEMO`.
6. Reload the page: the session is restored from the cookie.
7. Sign out: the member area sends you back to `/login`.

Automated checks:

```bash
cd backend && npm run typecheck
cd frontend && npm run typecheck && npm run build
```

---

## 8. Current status and next steps

| Area | State |
| --- | --- |
| Marketing site (home, pricing, gyms) | Ported and running on Vite |
| Auth (register, login, refresh, logout) | Working |
| Member dashboard, bookings, memberships, payments | Working |
| Admin, trainer and super-admin workspaces | API partly built; screens not ported yet |
| Live M-Pesa | Adapter prepared, DEMO mode active |
| Gym search, filters and gym detail page | Backend ready, screens not built |

The **old Next.js app** (`, app/`, `components/`, `lib/`, `proxy.ts`,
`next.config.ts`, root `package.json`) is still in the repository. It holds the
source of the marketing design and the old admin dashboards. It is not part of
the new stack and can be deleted once the admin screens are ported. Its
documentation is kept in `docs/LEGACY-NEXT-APP.md`.
