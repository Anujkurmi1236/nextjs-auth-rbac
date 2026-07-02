# Next.js Auth + RBAC API

A single Next.js 14 (App Router) application where the API routes under
`/api/v1` act as the backend, and the pages under `/dashboard` are a
frontend test client for those APIs. Built for the "Scalable REST API with
Authentication & Role-Based Access" assignment.

## Stack

- **Framework:** Next.js 14 (App Router), TypeScript
- **Database:** MongoDB via Mongoose
- **Auth:** JWT signed with `jsonwebtoken`, stored in an `httpOnly` cookie
- **Password hashing:** bcryptjs (12 salt rounds)
- **Validation:** Zod, on every route that accepts a body
- **Styling:** Tailwind CSS

## Why a single Next.js app

API routes and the frontend test client live in one codebase and deploy as
one unit, which is faster to ship in a 3-day window than standing up and
CORS-configuring two separate services. It's a genuine architectural choice
(not a shortcut) that's common in production Next.js apps too - see the
scalability note below for how this would evolve past a single app.

## Project structure

```
src/
  app/
    api/v1/
      auth/
        register/route.ts   POST   create account, first user becomes admin
        login/route.ts      POST   verify credentials, issue JWT cookie
        logout/route.ts     POST   clear the auth cookie
        me/route.ts         GET    current authenticated user
      products/
        route.ts             GET (list, paginated/filterable) / POST (create)
        [id]/route.ts         GET / PUT (owner or admin) / DELETE (admin only)
    login/, register/, dashboard/, dashboard/products/   -- frontend pages
    layout.tsx, globals.css
  components/       AuthProvider (client-side auth context), Navbar
  lib/
    db.ts            cached Mongoose connection
    auth.ts           hashing, JWT sign/verify, cookie options, requireAuth/requireRole guards
    apiResponse.ts    consistent success/error JSON shape + central error handler
    validation.ts     Zod schemas for every request body
    apiClient.ts      frontend fetch wrapper (client-side only)
  models/
    User.ts, Product.ts
  middleware.ts       edge-level redirect for logged-out users hitting /dashboard
scripts/seedAdmin.ts  optional: create/promote an admin user from .env
postman_collection.json
```

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env`:
   - `MONGODB_URI` - a local MongoDB instance (`mongodb://localhost:27017/nextjs_auth_rbac`)
     or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster connection string.
   - `JWT_SECRET` - any long random string (e.g. `openssl rand -hex 32`).

3. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.

4. **Create your first account** at `/register`. The **first account
   registered on a fresh database automatically becomes an admin**; every
   account after that defaults to `user`. (Alternatively, run
   `npm run seed:admin` after setting `SEED_ADMIN_EMAIL` /
   `SEED_ADMIN_PASSWORD` in `.env` to create or promote an admin directly.)

## API reference

Base path: `/api/v1`. All responses share one shape:

```json
// success
{ "success": true, "data": { ... }, "message": "optional" }
// error
{ "success": false, "message": "...", "errors": { "field": ["reason"] } }
```

Auth is via an `httpOnly` cookie set on login/register - the frontend
fetch wrapper sends it automatically (`credentials: "include"`); in
Postman, enable the cookie jar so it persists across requests. A ready-made
collection is in `postman_collection.json` (import it into Postman).

| Method | Endpoint                | Auth           | Description |
|--------|-------------------------|----------------|--------------|
| POST   | `/auth/register`       | Public         | Create an account. First user in the DB becomes admin. |
| POST   | `/auth/login`          | Public         | Verify credentials, set the JWT cookie. |
| POST   | `/auth/logout`         | Any            | Clear the JWT cookie. |
| GET    | `/auth/me`              | User/Admin     | Return the current user's profile. |
| GET    | `/products`             | User/Admin     | List products. Query params: `page`, `limit`, `search`, `category`. |
| POST   | `/products`             | User/Admin     | Create a product (creator is recorded as owner). |
| GET    | `/products/:id`         | User/Admin     | Get one product. |
| PUT    | `/products/:id`         | Owner or Admin | Update a product. |
| DELETE | `/products/:id`         | **Admin only** | Delete a product - the clearest demo of role-based restriction. |

Status codes used: `200` OK, `201` Created, `400` bad request, `401`
unauthenticated, `403` unauthorized (authenticated but not allowed), `404`
not found, `409` conflict (duplicate email), `422` validation failure, `500`
unexpected error.

## Security practices

- Passwords hashed with bcrypt (12 rounds), never returned in any API
  response (`select: false` on the schema plus a `toJSON` transform as a
  second safety net).
- JWT stored in an `httpOnly`, `sameSite=lax` cookie, `secure` in
  production - never exposed to client-side JS, which rules out
  XSS-based token theft.
- Every request body is validated with Zod before touching the database;
  validation errors return `422` with a field-level breakdown.
- Login returns the same generic error for "no such email" and "wrong
  password" so the endpoint can't be used to enumerate registered emails.
- Role checks happen server-side on every protected route
  (`requireAuth`/`requireRole` in `lib/auth.ts`) - the frontend hiding a
  button is only a UX nicety, never the actual security boundary.
- The Next.js **middleware** only checks cookie *presence* for page
  redirects (edge runtime can't verify JWTs); real verification always
  happens again inside the API route.
- Mongoose schemas cap string lengths and constrain types, which limits
  NoSQL injection surface. `mongoose.Types.ObjectId.isValid()` guards
  against malformed ids reaching the query layer.

## Scalability note

This assignment intentionally runs auth, business logic, and the frontend
in one Next.js app, since that's the fastest path to a fully working demo
in three days. Moving toward a larger system, the natural next steps:

- **Split the API out.** Once there's a second consumer of the API
  (mobile app, another frontend), extract `/api/v1` into its own service
  (e.g. Express or NestJS) so it can scale and deploy independently of the
  frontend, and add API-gateway-level rate limiting.
- **Cache read-heavy endpoints.** `GET /products` is the obvious candidate
  for a Redis cache keyed by the query params (page/search/category),
  invalidated on create/update/delete - cuts DB load for the common case
  of many reads per write.
- **Horizontal scaling.** Since JWTs are stateless (no server-side
  session store), any number of API instances can sit behind a load
  balancer without needing sticky sessions - the only shared state is
  MongoDB itself.
- **Database scaling.** Add indexes as query patterns emerge (already
  indexed: `email` unique, `product.name`, `product.category`); move to a
  MongoDB replica set for read scaling and failover, and consider sharding
  by category or region if the catalog grows large.
- **Observability.** Structured request logging (e.g. pino) plus a
  correlation id per request, shipped to a log aggregator, before this
  goes anywhere near production traffic.
- **Containerization.** A `Dockerfile` (multi-stage: install → build →
  slim runtime image) plus `docker-compose.yml` bundling the app and a
  Mongo container makes local setup and CI environments reproducible, and
  is the natural unit for deploying to ECS/Kubernetes later.

## Deploying to GitHub

```bash
git init
git add .
git commit -m "Next.js auth + RBAC API with Products CRUD"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```

Remember to **never commit `.env`** (it's already in `.gitignore`) - only
`.env.example` should be tracked.
