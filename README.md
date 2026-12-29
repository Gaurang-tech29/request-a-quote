# Request a Quote

A full-stack B2B corporate services quote request application built for the **GetMyServ** Junior Full-Stack Developer technical assessment. Businesses across the UAE can submit service requests with budgets in AED, browse open requests ordered newest first, filter by service category via the backend API, and view the number of quotes received for each request.

---

## Assessment Requirements Coverage

- Next.js (App Router) + TypeScript page displaying the request creation form and list of open requests
- Request fields: **Title**, **Category**, **Budget (AED)**, and **City** (all 7 UAE emirates)
- Separate Node.js + Express.js + TypeScript REST API (`POST /api/requests`, `GET /api/requests`, `GET /api/requests?category=...`, `GET /api/health`)
- PostgreSQL database managed with Prisma ORM and checked-in SQL migration (`requests` and `quotes` tables)
- One-to-many relationship between `Request` and `Quote`, displaying accurate `quoteCount` via Prisma `_count`
- Client-side and server-side validation with clear, field-specific error messages
- Responsive desktop, tablet, and mobile layout with zero horizontal scrolling
- Automated tests using Vitest and Supertest (16 executable validation/routing/serialization tests + 6 PostgreSQL integration tests gated behind `TEST_DATABASE_URL`)
- GitHub-ready repository structure, `.env.example` templates, Render blueprint, and deployment guide

---

## Features

- **Create service request:** Trims whitespace, validates title length (`3–120` chars), category enum, positive AED budget (up to two decimal places, max `10,000,000`), and UAE city enum on both frontend and backend. Prevents duplicate submissions with a synchronous ref guard and disabled submit state.
- **Browse open requests:** Fetches dynamically from Express API, displays title, formatted AED budget, category, city, creation date, and quote count with clear distinction between **0 quotes** (`No quotes yet`) and **1+ quotes** (`X quotes received`).
- **Server-side category filtering:** Filters via `GET /api/requests?category=...` (including URL-encoded special characters like `IT & Technology`), with an empty state and quick filter reset.
- **Explicit UX states:** Skeleton loading cards, empty state (filtered and unfiltered), dismissible creation confirmation (with a quick action if the active filter hides the newly created request), and network/database error banner with retry button.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React |
| Backend | Node.js, Express 4, TypeScript (strict), Zod, Helmet, CORS, dotenv |
| Database / ORM | PostgreSQL (Neon), Prisma ORM 6 |
| Testing | Vitest 3, Supertest 7 |
| Code Quality | ESLint 9, Prettier 3 |
| Deployment Targets | Vercel (Frontend), Render (Backend), Neon (PostgreSQL) |

---

## Architecture Overview

```text
Browser (Next.js App Router, :3000)
  └── fetch() with NEXT_PUBLIC_API_URL
        └── Express REST API (:4000)
              ├── Helmet, CORS, JSON size limit (10kb)
              ├── Routes (/api/health, /api/requests)
              ├── Controllers + Zod Validators
              ├── Service Layer (Prisma _count aggregation & Decimal serialization)
              └── Centralized Error Handler (consistent JSON errors, no stack leaks)
                    └── PostgreSQL (Neon) via Prisma ORM
                          ├── requests (1)
                          └── quotes   (many, FK request_id ON DELETE CASCADE)
```

---

## Repository Structure

```text
request-a-quote/
├── frontend/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── category-filter.tsx
│   │   ├── empty-state.tsx
│   │   ├── header.tsx
│   │   ├── loading-state.tsx
│   │   ├── quote-workspace.tsx
│   │   ├── request-card.tsx
│   │   ├── request-form.tsx
│   │   └── request-list.tsx
│   ├── lib/
│   │   ├── api.ts
│   │   ├── constants.ts
│   │   └── validation.ts
│   ├── types/
│   │   └── request.ts
│   ├── .env.example
│   ├── eslint.config.mjs
│   ├── next.config.ts
│   ├── postcss.config.mjs
│   ├── tsconfig.json
│   └── package.json
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── migration_lock.toml
│   │   │   └── 20261229000000_init/
│   │   │       └── migration.sql
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── controllers/request.controller.ts
│   │   ├── lib/
│   │   │   ├── constants.ts
│   │   │   ├── errors.ts
│   │   │   └── prisma.ts
│   │   ├── middleware/
│   │   │   ├── error-handler.ts
│   │   │   └── not-found.ts
│   │   ├── routes/
│   │   │   ├── health.routes.ts
│   │   │   └── request.routes.ts
│   │   ├── services/request.service.ts
│   │   ├── validators/request.validator.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   │   ├── requests.integration.test.ts
│   │   └── requests.validation.test.ts
│   ├── .env.example
│   ├── eslint.config.mjs
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   └── package.json
├── .gitignore
├── .prettierrc
├── .prettierignore
├── INTERVIEW_GUIDE.md
├── package.json
├── render.yaml
└── README.md
```

---

## Prerequisites

- Node.js `>= 20.0.0`
- npm `>= 10.0.0`
- A PostgreSQL database connection string (e.g., an existing **Neon PostgreSQL** project)

---

## Local Setup

### 1. Install dependencies

From the repository root:

```bash
npm run install:all
```

### 2. Configure environment variables

Copy both example files (`.env` files are gitignored and must never be committed):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

**`backend/.env`** — replace the placeholder with your actual Neon PostgreSQL connection string:

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
```

**`frontend/.env.local`**:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3. Generate Prisma client, apply migrations, and seed sample data

After adding your real `DATABASE_URL` to `backend/.env`:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

> **Note:** `npm run db:deploy` applies the checked-in `backend/prisma/migrations/20261229000000_init/migration.sql` migration cleanly. For future schema changes during local development, use `npm run db:migrate`.

The seed script (`backend/prisma/seed.ts`) inserts **9 fictional UAE business requests** and **15 fictional quotes** using deterministic IDs and `upsert`, making it completely safe to re-run without duplicating rows. Two seeded requests intentionally have `0` quotes, and the `Other` category intentionally has `0` requests to showcase the empty filter state.

### 4. Start backend and frontend

Open two terminals from the repository root:

```bash
# Terminal 1 — Express API (http://localhost:4000)
npm run dev:backend

# Terminal 2 — Next.js App (http://localhost:3000)
npm run dev:frontend
```

---

## Running Checks & Automated Tests

```bash
# TypeScript strict checks
npm run typecheck

# ESLint checks
npm run lint

# Prettier check
npm run format:check

# Production builds
npm run build

# Executable API validation, routing, error-handling, and serialization tests (mocked Prisma)
npm test

# PostgreSQL integration tests (requires TEST_DATABASE_URL pointing to a SEPARATE test database)
npm run test:integration
```

### Test Safety Guard

`backend/tests/requests.integration.test.ts` clears the `quotes` and `requests` tables before each test case. To prevent accidentally overwriting a development or production database, the suite **automatically skips** unless `TEST_DATABASE_URL` is set **and** differs from `DATABASE_URL`.

To run the integration tests against a dedicated test database:

```bash
DATABASE_URL="postgresql://.../test_db?sslmode=require" npm run db:deploy
TEST_DATABASE_URL="postgresql://.../test_db?sslmode=require" npm run test:integration
```

---

## API Reference

### `GET /api/health`

Lightweight liveness check for deployment verification.

```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-12-29T05:30:00.000Z"
}
```

### `POST /api/requests`

Creates a new service request with initial `quoteCount: 0`.

**Request body**

```json
{
  "title": "Corporate website development",
  "category": "IT & Technology",
  "budget": 5000,
  "city": "Dubai"
}
```

**Response (`201 Created`)**

```json
{
  "success": true,
  "data": {
    "id": "cm...",
    "title": "Corporate website development",
    "category": "IT & Technology",
    "budget": "5000.00",
    "city": "Dubai",
    "quoteCount": 0,
    "createdAt": "2026-12-29T05:30:00.000Z"
  }
}
```

### `GET /api/requests`

Returns all requests ordered newest first (`createdAt DESC`, tie-broken by `id DESC`), each with its associated `quoteCount`.

Optional query parameter: `?category=IT%20%26%20Technology`

**Response (`200 OK`)**

```json
{
  "success": true,
  "data": [
    {
      "id": "req-seed-01",
      "title": "Corporate website development",
      "category": "IT & Technology",
      "budget": "18500.00",
      "city": "Dubai",
      "quoteCount": 3,
      "createdAt": "2026-12-29T06:00:00.000Z"
    }
  ]
}
```

### Error Response Format

All `4xx`/`5xx` errors return a consistent JSON structure without exposing credentials or stack traces:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please review the highlighted fields and try again.",
    "details": {
      "budget": "Budget must be greater than 0 AED."
    }
  }
}
```

Supported status codes: `200`, `201`, `400` (validation/invalid JSON), `403` (CORS origin rejected), `404` (route/record not found), `409` (unique conflict), `413` (payload > 10kb), `500` (unexpected/database error), `503` (database unavailable).

---

## Database Schema & Relationships

- **`requests`** table: `id`, `title` (`VARCHAR(120)`), `category` (`VARCHAR(60)`), `budget` (`DECIMAL(12,2)`), `city` (`VARCHAR(60)`), `created_at`, `updated_at`. Indexed on `category` and `created_at DESC`.
- **`quotes`** table: `id`, `request_id` (FK → `requests.id`, `ON DELETE CASCADE`), `provider_name` (`VARCHAR(120)`), `amount` (`DECIMAL(12,2)`), `created_at`. Indexed on `request_id`.
- **Quote counts:** Retrieved via Prisma's `include: { _count: { select: { quotes: true } } }`, computing counts in a single database query without N+1 lookups.
- **Decimal safety:** Prisma `Decimal` values are serialized with `.toFixed(2)` so currency amounts arrive consistently as fixed-precision strings (e.g., `"5000.00"`).

---

## Deployment Instructions

### 1. Database (Neon PostgreSQL)

Use your existing Neon PostgreSQL project and copy its pooled/direct connection string with `?sslmode=require`. Run migrations and seed once against it:

```bash
DATABASE_URL="<your-neon-url>" npm run db:deploy
DATABASE_URL="<your-neon-url>" npm run db:seed
```

### 2. Backend (Render)

A `render.yaml` blueprint is included at the repository root. Alternatively, configure a Render Web Service manually:

- **Root Directory:** `backend`
- **Build Command:** `npm ci && npx prisma generate && npm run build`
- **Start Command:** `npx prisma migrate deploy && npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `PORT=10000` (or Render's injected `PORT`)
  - `DATABASE_URL=<your-neon-postgresql-connection-string>`
  - `CORS_ORIGIN=<your-vercel-frontend-url>` (no trailing slash; comma-separated if multiple)

### 3. Frontend (Vercel)

- **Framework Preset:** Next.js
- **Root Directory:** `frontend`
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL=<your-render-backend-url>` (no trailing slash)

After Vercel finishes deploying, update `CORS_ORIGIN` on Render with the exact Vercel origin URL and redeploy the backend if needed.

---

## Key Design Decisions

- **Strict separation of frontend and backend:** Express serves as a standalone REST API rather than using Next.js API routes, matching the assessment requirement and keeping deployment concerns decoupled.
- **Consistent domain enums:** Service categories and UAE emirates are defined identically in `backend/src/lib/constants.ts` and `frontend/lib/constants.ts` to prevent drift.
- **Fixed-precision money handling:** Stored as PostgreSQL `DECIMAL(12,2)` and serialized as fixed two-decimal strings instead of floating-point numbers.
- **Restrained corporate UI:** Clean `#F6F8FB` canvas, crisp `#FFFFFF` cards with `#E2E8F0` borders, `#2563EB` primary action, `Inter` typography, and an 8px spacing scale—avoiding decorative clutter, gradients, or fake dashboard metrics.
- **Accessible & defensive controls:** Explicit `<label>` associations, `aria-invalid` / `aria-describedby` error wiring, visible focus indicators, `AbortController` race-condition protection on category filter fetches, and custom cross-browser `<select>` styling.

---

## Current Limitations & Pending Steps

- **Database connection pending:** No live Neon `DATABASE_URL` was provided to the workspace during generation, so `prisma migrate deploy`, `prisma/seed.ts`, and the 6 PostgreSQL integration tests in `backend/tests/requests.integration.test.ts` still need to be executed after adding `DATABASE_URL` (and optionally `TEST_DATABASE_URL`) to `backend/.env`.
- **Single-page scope:** Quotation submission and authentication are intentionally excluded to stay aligned with the 4-hour assessment brief.
- **Screenshots:** Screenshots were captured during local browser inspection prior to connecting Neon; once seeded, consider adding a desktop and mobile screenshot of the populated list to the repository.

---

## AI Assistance Disclosure

AI assistance (Antigravity / Gemini) was used transparently during development for:

- Architecture and folder-structure planning aligned with the assessment criteria
- Scaffolding and implementing the Express/TypeScript/Prisma backend and Next.js/Tailwind frontend
- Writing Zod validation schemas, Prisma seed data, and Vitest/Supertest test suites
- Debugging Vitest module hoisting, sandboxed network/port steps, and cross-browser `<select>` rendering issues found during live browser inspection
- Drafting this `README.md` and the companion `INTERVIEW_GUIDE.md`

Before submitting, the candidate should personally review the codebase, add the Neon connection string to `backend/.env`, run migrations/seeding/integration tests, verify the live end-to-end flow, and be ready to explain each component using [INTERVIEW_GUIDE.md](./INTERVIEW_GUIDE.md).
