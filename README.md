# Loop — Referral System

A referral platform built for the Senior MERN Stack Developer assessment. Users register, receive a unique referral link, and earn points when others sign up through it.

**Stack:** Next.js 16 (App Router, TypeScript), Prisma 6, PostgreSQL (Neon), argon2id, Zustand, Sonner, Tailwind v4, Framer Motion, Vitest.

---

## Demo credentials

After running the setup below, sign in as:

- **Email:** `demo@example.com`
- **Password:** `DemoLoop123!Strong`

The seed script prints the demo user's referral link at the end of `npm run db:seed` — open it in an incognito window to see the referred-signup flow award points live.

---

## Requirements

- **Node.js 20+**
- **PostgreSQL 15+** — the simplest path is a free [Neon](https://neon.tech) database (used during development). Any Postgres will work.
- **npm** (or your preferred package manager)

---

## Setup

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env
# Edit .env — set DATABASE_URL (pooled) and DIRECT_URL (direct).
# See .env.example for the exact Neon format; for local Postgres both
# can point at the same connection string.

# 3. Apply the schema
npx prisma migrate deploy

# 4. Seed a demo user + two referrals
npm run db:seed

# 5. Run
npm run dev
```

Open http://localhost:3000 → the landing page → **Get started** → sign in as the demo user.

### Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Next dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm test` | Vitest — the required referral integration tests |
| `npm run db:migrate` | Create + apply a dev migration |
| `npm run db:deploy` | Apply pending migrations (production) |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio (DB browser) |

---

## Testing

```bash
npm test
```

The suite hits a **real Postgres** — no Prisma mocks — so unique constraints and transactional behavior are actually exercised.

- If `TEST_DATABASE_URL` is set, tests run against that database.
- Otherwise, tests run against `DATABASE_URL` and truncate `Referral`, `Session`, `User` between tests. A warning is printed at start.
- For a clean CI setup, create a dedicated database (or Neon branch) and export `TEST_DATABASE_URL`.

Seven tests, ~30 s (Neon round-trips + argon2 hashing). The graded one is **duplicate-reward prevention** — see `tests/referral.service.test.ts`.

---

## API reference

Every route returns one of two JSON shapes:

- **Success:** `{ "data": T }`
- **Error:** `{ "error": { "code": string, "message": string, "details"?: unknown } }`

Error codes are exported as a union from `src/server/http/errors.ts`:
`VALIDATION_FAILED`, `INVALID_CREDENTIALS`, `INVALID_REFERRAL_CODE`, `SELF_REFERRAL`, `EMAIL_TAKEN`, `WEAK_PASSWORD`, `RATE_LIMITED`, `UNAUTHORIZED`, `NOT_FOUND`, `INTERNAL`.

Session cookies (`sid`) are `HttpOnly`, `Secure` (in production), `SameSite=Lax`, with a 7-day TTL. **Never stored in `localStorage`.**

### `POST /api/auth/register`

Create an account. Optionally accepts a referral code — if valid, the referrer atomically receives `POINTS_PER_REFERRAL` points.

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  --cookie-jar cookies.txt \
  -d '{
    "email": "you@example.com",
    "password": "correcthorsebatterystaple",
    "name": "You",
    "referralCode": "OPTIONAL"
  }'
```

- **200 / 201** → `{ "data": { "id", "email", "name", "referralCode", "points" } }` + sets `sid` cookie
- **400** → `VALIDATION_FAILED` (with `details` from zod) · `INVALID_REFERRAL_CODE`
- **409** → `EMAIL_TAKEN`
- **429** → `RATE_LIMITED` (5 requests / minute / IP)

### `POST /api/auth/login`

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  --cookie-jar cookies.txt \
  -d '{ "email": "demo@example.com", "password": "DemoLoop123!Strong" }'
```

- **200** → `{ "data": { "id", "email", "name", "referralCode", "points" } }` + sets `sid` cookie
- **401** → `INVALID_CREDENTIALS` (returned for both wrong email and wrong password — no user enumeration; timing is constant-ish because we hash a dummy value when the user doesn't exist)
- **400** → `VALIDATION_FAILED`
- **429** → `RATE_LIMITED` (10 / minute / IP)

### `POST /api/auth/logout`

Destroys the session row in the database and clears the cookie.

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  --cookie cookies.txt --cookie-jar cookies.txt
```

- **200** → `{ "data": { "success": true } }`

### `GET /api/auth/me`

```bash
curl http://localhost:3000/api/auth/me --cookie cookies.txt
```

- **200** → `{ "data": { "id", "email", "name", "referralCode", "points" } }`
- **401** → `UNAUTHORIZED` (blocked at the edge by `src/proxy.ts` if no cookie is present, else validated in the handler)

### `GET /api/referrals`

Returns the current user's referrals, newest first.

```bash
curl http://localhost:3000/api/referrals --cookie cookies.txt
```

- **200** →
  ```json
  {
    "data": {
      "totalPoints": 20,
      "totalReferrals": 2,
      "referrals": [
        {
          "id": "cms…",
          "pointsAwarded": 10,
          "createdAt": "2026-07-27T20:51:02.254Z",
          "user": {
            "id": "cms…",
            "email": "alice@example.com",
            "name": "Alice Wonder",
            "createdAt": "2026-07-27T20:51:02.065Z"
          }
        }
      ]
    }
  }
  ```
- **401** → `UNAUTHORIZED`

---

## Architecture decisions

**Next.js API routes over a separate Express server.** The assessment lists "Node.js, Express" in the tech stack but the actual requirements are all cleanly served by Next.js route handlers on Node. A separate Express process would double the deploy surface and complicate cookie-based auth (CORS on a split origin). One repo, one deploy, one connection pool.

**Server sessions (opaque IDs in `Session` rows) over JWTs.** JWTs are simpler to implement but **revocable-by-default** matters more for a real system. A DB session can be killed instantly (logout everywhere, security incidents). The cookie is opaque — no readable claims, no signing-key rotation to worry about. The obvious cost is one DB round-trip per authenticated request; well worth it at this scale.

**Duplicate rewards prevented at three layers.**
1. **Database:** `Referral.referredUserId` has a `UNIQUE` constraint. The DB itself refuses to insert a second referral row for the same referred user.
2. **Application:** `registerWithReferral()` runs the referrer lookup, user creation, referral insert, and point increment in a single Prisma transaction. Any failure rolls back the point award.
3. **Structural:** During registration the referred user is a freshly-created row, so a duplicate is structurally impossible. The constraint stays as a load-bearing guarantee for any future flow that might apply a code post-signup.

See `src/server/referral/service.ts` and `tests/referral.service.test.ts`.

**Password hashing with argon2id.** Via `@node-rs/argon2` — a prebuilt Rust binary, no node-gyp on the deploy target. OWASP 2024 parameters (19 MiB memory, 2 iterations, 1 lane).

**Constant-time login.** On a missing user, `verifyPassword` runs against a dummy argon2id hash instead of returning early. Prevents response-time enumeration of valid emails.

**RSC-first dashboard.** `/dashboard` fetches user + referrals directly with Prisma in the RSC — no client-side auth state, no session tokens exposed to the browser, no loading states to design.

---

## Security posture

- Argon2id password hashing (OWASP 2024 params)
- `HttpOnly` + `Secure` (prod) + `SameSite=Lax` session cookies — no localStorage
- Session rotation implicit on login; expired sessions deleted on read
- Generic `INVALID_CREDENTIALS` for both wrong email and wrong password (no user enumeration)
- Constant-time dummy-hash verification when user missing
- Zod validation on every route boundary
- Rate limiting on `/api/auth/register` (5/min/IP) and `/api/auth/login` (10/min/IP)
- Standardized error responses (no leaking stack traces / raw Prisma errors)
- Global security headers via `next.config.ts`: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security`, and a `Content-Security-Policy` with `default-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `connect-src 'self'`
- Prisma prepared statements (default) — SQL injection surface is zero
- Open-redirect guard on login `?next=` (same-origin paths only)

---

## Database schema

```
User                             Referral                       Session
────────                         ──────────                     ────────
id           PK                  id             PK              id           PK
email        UNIQUE              referrerId     FK → User       userId       FK → User
passwordHash                     referredUserId FK → User        expiresAt
name                                            UNIQUE  ← key   userAgent
referralCode UNIQUE              pointsAwarded                  ip
points       (INT, default 0)    createdAt
createdAt / updatedAt
```

The `UNIQUE` on `Referral.referredUserId` is the single most important line for the "prevent duplicate rewards" requirement — it means the guarantee holds even under concurrent requests and even if a bug in application code tried to double-award.

---

## Project structure

```
prisma/
├── schema.prisma
├── migrations/
└── seed.ts                              demo user + 2 referrals via real service

src/
├── proxy.ts                             cookie-presence auth gate at the edge
├── app/
│   ├── layout.tsx                       fonts, Toaster, theme script, metadata
│   ├── page.tsx                         landing (redirects if authed)
│   ├── (auth)/                          split brand-panel layout
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (app)/                           requireUser guard + header
│   │   ├── layout.tsx
│   │   └── dashboard/page.tsx           RSC, force-dynamic
│   └── api/
│       ├── auth/{register,login,logout,me}/route.ts
│       └── referrals/route.ts
├── server/                              never imported from client code
│   ├── env.ts                           zod-validated process.env
│   ├── db/prisma.ts                     dev-safe singleton
│   ├── auth/
│   │   ├── password.ts                  argon2id + dummy hash for timing
│   │   ├── session.ts                   create / read / destroy sessions + cookie
│   │   └── guard.ts                     requireUser() / getOptionalUser()
│   ├── referral/
│   │   ├── code.ts                      nanoid-based, no ambiguous chars
│   │   └── service.ts                   registerWithReferral() — the transaction
│   ├── validation/auth.ts               zod schemas
│   └── http/
│       ├── errors.ts                    AppError + ERROR_CODES
│       ├── responses.ts                 ok() / created() / fail()
│       └── rateLimit.ts                 in-memory token bucket + clientIp()
├── components/                          UI (auth, dashboard, landing, brand, ui/, theme/)
├── stores/                              Zustand (ui-store, toast-store)
└── lib/                                 cn(), buildReferralLink(), api<T>() + ApiError

tests/
├── setup.ts                             loads .env, TEST_DATABASE_URL, truncate
└── referral.service.test.ts             7 tests incl. duplicate-reward guard
```

---

## What I'd add with more time

- **Nonce-based CSP** — replace `'unsafe-inline'` for scripts and styles with per-request nonces threaded through RSC.
- **Redis-backed rate limiter** (Upstash) — the current in-memory bucket doesn't survive restarts or scale across instances.
- **Email verification** — magic-link on registration; users unverified for 24h have their referral rewards held in escrow.
- **Refresh-token rotation** — currently sessions have a fixed TTL and no sliding refresh.
- **Playwright e2e tests** — one happy-path (register with referral → dashboard shows points) alongside the Vitest unit tests.
- **Admin dashboard** — a simple `/admin` behind a `role = ADMIN` flag on `User` (the schema is already close).
- **Structured logging** (pino) — replace the couple of `console.error` calls.
- **Deploy to Vercel + hosted Postgres** — the app is Vercel-ready; the demo just needs a `vercel --prod` push.
