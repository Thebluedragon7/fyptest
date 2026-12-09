# FYP Test — Express + Drizzle + React

A full-stack rewrite of the original Express/EJS/Prisma application:

- **API:** Express 5, Drizzle ORM, `mysql2`, Passport sessions, JWT, Redis, Multer
- **Web:** React 19, Vite+, TanStack Router, TanStack Query, SB Admin 2 styling
- **Infra:** pnpm workspace, Node 24 LTS, Docker Compose (MySQL + Redis)

## Requirements

- **Node.js 24 LTS** (`nvm use`)
- **pnpm 12** (`corepack enable`)
- **Docker** with Compose v2

## Quick start

```bash
cp .env.example .env          # then replace the secret values
pnpm install
pnpm docker:up                # MySQL + Redis, waits for healthchecks
pnpm db:migrate               # apply the Drizzle baseline
pnpm dev                      # API :3000 + web :5173
```

Open <http://localhost:5173>. On a fresh database, visit
<http://localhost:5173/register> to create the first admin. Registration closes
after the first admin exists; further admins are created from the dashboard.

### Local services

| Service | URL | Notes |
|---|---|---|
| Web (Vite) | http://localhost:5173 | HMR, proxies API requests to `:3000` |
| API | http://localhost:3000 | Express |
| MySQL | `127.0.0.1:3306` | `fyp` / `fyp`, database `fyp_test` |
| Redis | `127.0.0.1:6379` | sessions, rate limits, stats cache |
| Adminer | http://localhost:8080 | `pnpm docker:tools` |
| RedisInsight | http://localhost:5540 | `pnpm docker:tools` |

MySQL and Redis are bound to `127.0.0.1` only. Change the port variables in
`.env` if they conflict with something already running.

## Environment

All configuration lives in the root `.env` (shared by Compose and the API).
See [`.env.example`](./.env.example). Important variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port, default `3000` |
| `DATABASE_URL` | MySQL connection string |
| `REDIS_URL` | Redis connection string; required in production |
| `ACCESS_TOKEN_SECRET` | JWT access-token signing key |
| `REFRESH_TOKEN_SECRET` | JWT refresh-token signing key |
| `SESSION_SECRET` | Express session signing key |
| `LOG_LEVEL` | pino level (`debug` in development) |

`allowPublicKeyRetrieval=true` is present in the development `DATABASE_URL`
because MySQL 8.4 uses `caching_sha2_password`. Do not use that flag for a
remote production database; use TLS or a trusted server public key instead.

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Architecture

```
apps/api
├── src/auth           Passport, JWT, password hashing
├── src/http           Express routes, middleware, validation
├── src/services       Business logic (no Express types)
├── src/repositories   Drizzle queries (no HTTP types)
├── src/infra          MySQL, Redis, cache, sessions, logger, files
├── src/schemas        Zod request schemas
└── drizzle            Generated SQL migrations

apps/web
├── src/routes         TanStack Router file routes
├── src/components     Layout, forms, UI primitives
├── src/lib            API client, query options, types
└── public             SB Admin 2 CSS and images
```

The `http → services → repositories` split separates HTTP concerns, business
logic, and database access.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Run API and web in parallel |
| `pnpm dev:api` / `pnpm dev:web` | Run one side |
| `pnpm build` | Type-check/build API and build web |
| `pnpm start` | Start the API; it serves `apps/web/dist` |
| `pnpm test` | Vitest for API and web |
| `pnpm check` | Vite+ format, lint, and type-check for web |
| `pnpm typecheck` | Type-check both apps |
| `pnpm db:generate` | Generate a Drizzle migration from the schema |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:push` | Push schema directly (development shortcut) |
| `pnpm db:studio` | Open Drizzle Studio |
| `pnpm docker:up` | Start MySQL + Redis and wait for health |
| `pnpm docker:tools` | Also start Adminer and RedisInsight |
| `pnpm docker:reset` | Delete volumes and recreate services |
| `pnpm docker:logs` | Follow container logs |

## API overview

### Public / human auth

```
GET    /api/health
GET    /api/health/live
POST   /auth/register
POST   /auth/login
POST   /auth/token
DELETE /auth/logout
GET    /api/human              POST   /api/human
GET    /api/human/:id          PATCH  /api/human/:id    DELETE /api/human/:id
GET    /api/car                POST   /api/car
GET    /api/car/:id            PATCH  /api/car/:id      DELETE /api/car/:id
```

`/api/human` and `/api/car` require `Authorization: Bearer <accessToken>`.
They are self-scoped: listing humans returns only the authenticated human, and
car/human reads, updates, and deletes are restricted to that human's records.
Refresh tokens are stored in MySQL and rotated on login. Access tokens expire
after 30 minutes; refresh tokens after 7 days.

### Admin session + CRUD

```
GET    /api/admin/session
POST   /api/admin/login
POST   /api/admin/logout
POST   /api/admin/register        # first admin only
GET    /api/admin/stats

GET/POST            /api/admin/humans
GET/PATCH/DELETE    /api/admin/humans/:id
GET/POST            /api/admin/cars
GET/PATCH/DELETE    /api/admin/cars/:id
GET/POST            /api/admin/admins
GET/PATCH/DELETE    /api/admin/admins/:id
GET                 /api/admin/tokens
DELETE              /api/admin/tokens/:id
```

Admin routes use an httpOnly session cookie (`fyp.sid`). Login is rate-limited
to 5 attempts per 15 minutes per IP; the human login endpoint has its own limit.

### Redis usage

- **Sessions:** `connect-redis`; sessions survive API restarts.
- **Rate limiting:** `rate-limit-redis` for both login endpoints.
- **Stats cache:** 30-second cache-aside for `/api/admin/stats`, invalidated on
  human/car/admin/token mutations.
- **Health:** `/api/health` reports MySQL and Redis status.

## Database

The schema is defined in `apps/api/src/db/schema.ts` and mirrors the original
Prisma tables (`Human`, `Car`, `Token`, `Admin`). Migrations are generated to
`apps/api/drizzle/` and applied with `pnpm db:migrate`.

For a fresh database, no data migration is needed. To reset everything:

```bash
pnpm docker:reset
pnpm db:migrate
```

## Production build

```bash
pnpm build
pnpm start
```

The API serves `apps/web/dist` with an SPA fallback, so frontend and backend
share one origin and session cookies stay simple. Put the process behind HTTPS
before setting `NODE_ENV=production`; session cookies are marked `Secure` in
production.

## Notes

- Uploaded car images are stored in `apps/api/uploads/` and served from
  `/uploads`. The directory is gitignored.
- The dashboard never returns password hashes or refresh tokens.
- The first-admin registration flow is intentionally one-shot.
- `MemoryStore` is only used when Redis is unavailable in development/tests.
  Production fails fast if Redis is missing.
- CSRF protection is not implemented. `SameSite=Lax` mitigates cross-site
  POSTs; add a token-based CSRF layer before exposing the admin API broadly.
