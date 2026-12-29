# Request a Quote

A full-stack B2B corporate services quote request application built for the **GetMyServ** Junior Full-Stack Developer technical assessment. UAE businesses can submit service requests with budgets in AED, browse open requests ordered newest first, filter by category via the backend API, and view the number of quotes received for each request.

---

## Project Status

- **Local application:** Running and verified end-to-end against Neon PostgreSQL (`http://localhost:3000` frontend, `http://localhost:4000` API).
- **Database:** Initial Prisma migration (`20261229000000_init`) applied and seeded with 9 fictional UAE requests and 15 fictional quotes (including zero-quote requests and an empty `Other` category).

- **Live Frontend (Vercel):** https://request-a-quote-one.vercel.app
- **Live Backend (Render):** https://request-a-quote.onrender.com
- **API Health Check:** https://request-a-quote.onrender.com/api/health
- **Deployment Status:** Frontend and backend successfully deployed and connected to Neon PostgreSQL.
- **Demo Note:** The application uses fictional sample data only. The backend is hosted on Render's free tier, so the initial request may take additional time after inactivity.


---

## Key Features & Requirements Coverage

- **Create requests:** Next.js + TypeScript form for **Title** (3–120 chars, trimmed), **Category** (8 service categories), **Budget in AED** (positive, up to 2 decimal places, max `10,000,000`), and **City** (all 7 UAE emirates). Validates on both client and server, guards against duplicate submissions (`useRef` + disabled state), resets on success, and refreshes the list immediately without a page reload.
- **Browse open requests:** Fetches dynamically from Express (`createdAt DESC`), showing AED formatting, category, city, creation date, and quote count with clear visual distinction between **0 quotes** (`No quotes yet`) and **1+ quotes** (`X quotes received`).
- **Server-side category filtering:** Queries `GET /api/requests?category=...` (including URL-encoded values like `IT%20%26%20Technology`), with empty states and one-click filter reset.
- **Resilient UX:** Skeleton loaders, inline field-specific validation errors, accessible labels/focus states, `AbortController` race protection on filter switches, and a retryable error banner.
- **Scope:** Intentionally focused on the assessment brief (no authentication or quote submission workflow).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React |
| Backend | Node.js, Express 4, TypeScript (strict), Zod, Helmet, CORS, dotenv |
| Database / ORM | PostgreSQL (Neon), Prisma ORM 6 |
| Testing | Vitest 3, Supertest 7 |
| Code Quality | ESLint 9, Prettier 3 |
| Deployment | Vercel (Frontend), Render (Backend), Neon (Database) |

---

## Architecture & Repository Structure

```text
Browser (Next.js App Router, :3000)
  └── fetch() via NEXT_PUBLIC_API_URL
        └── Express REST API (:4000)
              ├── Helmet, CORS, 10kb JSON limit
              ├── Routes (/api/health, /api/requests)
              ├── Controllers + Zod Validators
              ├── Service Layer (Prisma _count aggregation & Decimal serialization)
              └── Centralized Error Handler (consistent JSON errors)
                    └── PostgreSQL (Neon) via Prisma ORM
                          ├── requests (1)
                          └── quotes   (many, FK request_id ON DELETE CASCADE)
```

```text
request-a-quote/
├── frontend/
│   ├── app/             # layout.tsx, page.tsx, globals.css
│   ├── components/      # header, quote-workspace, request-form, request-list,
│   │                    # request-card, category-filter, empty-state, loading-state
│   ├── lib/             # api.ts, validation.ts, constants.ts
│   ├── types/           # request.ts
│   ├── .env.example
│   └── next.config.ts
├── backend/
│   ├── prisma/          # schema.prisma, seed.ts, migrations/20261229000000_init/
│   ├── src/
│   │   ├── controllers/ # request.controller.ts
│   │   ├── lib/         # constants.ts, errors.ts, prisma.ts
│   │   ├── middleware/  # error-handler.ts, not-found.ts
│   │   ├── routes/      # health.routes.ts, request.routes.ts
│   │   ├── services/    # request.service.ts
│   │   ├── validators/  # request.validator.ts
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/           # requests.validation.test.ts, requests.integration.test.ts
│   ├── .env.example
│   └── vitest.config.ts
├── .gitignore
├── .prettierrc
├── package.json
├── render.yaml
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js `>= 20.0.0` and npm `>= 10.0.0`
- A PostgreSQL connection string (e.g., Neon PostgreSQL with `?sslmode=require`)

### 1. Install dependencies


### 1. Clone the repository and install dependencies

```bash
git clone https://github.com/Gaurang-tech29/request-a-quote.git
cd request-a-quote
npm run install:all
```

### 2. Configure environment variables

Copy the example templates (`.env` files are gitignored):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Set your database connection string in `backend/.env`:

```env
PORT=4000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
```

Verify `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### 3. Generate Prisma client, apply migrations, and seed

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
```

`npm run db:seed` uses deterministic IDs and `upsert`, so re-running it updates records in place without duplicating rows. For future local schema changes, use `npm run db:migrate`.

### 4. Run development servers

Open two terminals from the repository root:

```bash
npm run dev:backend    # Express API at http://localhost:4000
npm run dev:frontend   # Next.js App at http://localhost:3000
```

---

## API Reference

### `GET /api/health`

Liveness check for deployment verification. Returns `200 OK`:

```json
{
  "success": true,
  "status": "ok",
  "timestamp": "2026-12-29T05:30:00.000Z"
}
```

### `POST /api/requests`

Creates a new request (`quoteCount` starts at `0`).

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

Returns requests ordered newest first (`createdAt DESC`, tie-broken by `id DESC`). Supports optional category filtering via `?category=IT%20%26%20Technology`. Returns `200 OK`:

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
      "createdAt": "2026-12-28T06:00:00.000Z"
    }
  ]
}
```

### Error Format

Errors return a consistent payload without exposing credentials or stack traces (supporting `400`, `403`, `404`, `409`, `413`, `500`, and `503`):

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

---

## Database Design

- **`requests`:** `id`, `title` (`VARCHAR(120)`), `category` (`VARCHAR(60)`), `budget` (`DECIMAL(12,2)`), `city` (`VARCHAR(60)`), `created_at`, `updated_at`. Indexed on `category` and `created_at DESC`.
- **`quotes`:** `id`, `request_id` (FK → `requests.id`, `ON DELETE CASCADE`), `provider_name` (`VARCHAR(120)`), `amount` (`DECIMAL(12,2)`), `created_at`. Indexed on `request_id`.
- **Single-query counts:** Uses Prisma `include: { _count: { select: { quotes: true } } }` to avoid N+1 queries.
- **Currency safety:** Prisma `Decimal` values are serialized with `.toFixed(2)` to avoid floating-point rounding drift.
- **Design choices:** Domain enums are kept in sync across `backend/src/lib/constants.ts` and `frontend/lib/constants.ts`; Express runs as a standalone API rather than Next.js API routes; seeded timestamps use a fixed past anchor (`2026-12-28`) so newly submitted requests always sort to the top.

---

## Testing & Verification

### Commands

```bash
npm run typecheck         # Strict TypeScript checks (backend & frontend)
npm run lint              # ESLint checks (backend & frontend)
npm run format:check      # Prettier formatting check
npm run build             # Production builds (backend & frontend)
npm test                  # 16 API validation, routing & serialization tests (mocked Prisma)
npm run test:integration  # Optional 6 PostgreSQL integration tests (separate DB required)
```

### Verified Results

- **Automated API tests (`npm test`):** **16/16 passed** (`backend/tests/requests.validation.test.ts` — Vitest + Supertest with mocked Prisma client, covering health check, valid creation, missing fields, 7 invalid budget cases, decimal budgets, unsupported enums, ordering, URL-encoded category filtering, invalid query params, malformed JSON, and `404`).
- **TypeScript (`npm run typecheck`):** Passed for both backend and frontend with zero errors.
- **ESLint (`npm run lint`):** Passed for both backend and frontend with zero errors and zero warnings.
- **Production builds (`npm run build`):** Both backend and frontend builds succeeded.
- **Production deployment verification:** Successfully verified request creation, decimal AED budget formatting, category filtering, quote counts, input validation, and data persistence across page reloads using the deployed Vercel frontend, Render API, and Neon PostgreSQL database.
- **Responsive & live browser checks:** Verified zero horizontal overflow at desktop (`1280×800`), tablet (`768×1024`), and mobile (`390×844`) viewports during initial UI inspection, plus live Neon PostgreSQL checks at desktop (`1280×800`) and mobile (`390×844`) covering the 9 seeded requests, category filtering (`IT & Technology`, `Other`), inline validation errors, request creation, and persistence across reload.
- **PostgreSQL integration tests (`npm run test:integration`):** **Optional / not yet executed.** `backend/tests/requests.integration.test.ts` clears `quotes` and `requests` before each test and skips unless `TEST_DATABASE_URL` differs from `DATABASE_URL`. Because different connection strings (e.g., pooled vs. direct URLs) can still target the same database, `TEST_DATABASE_URL` must point to a **physically separate test database or isolated database branch**—never a development or production database:

```bash
DATABASE_URL="postgresql://.../test_db?sslmode=require" npm run db:deploy
TEST_DATABASE_URL="postgresql://.../test_db?sslmode=require" npm run test:integration
```

---

## Deployment Instructions


## Deployment Instructions

### 1. Database (Neon PostgreSQL)

Ensure the Neon database has migrations applied (`npm run db:deploy`) and optional sample data seeded (`npm run db:seed`).

### 2. Backend (Render)

**Live API:** https://request-a-quote.onrender.com

A `render.yaml` blueprint is included at the repository root. The live backend was deployed using the following configuration:

- **Branch:** `main`
- **Root Directory:** `backend`
- **Build Command:** `npm ci --include=dev && npm run build`
- **Start Command:** `npx prisma migrate deploy && npm start`
- **Health Check Path:** `/api/health`
- **Instance Type:** Free

Environment variables:

| Variable | Value |
| --- | --- |
| NODE_ENV | production |
| PORT | 10000 |
| DATABASE_URL | Your Neon PostgreSQL connection string (secret) |
| CORS_ORIGIN | http://localhost:3000,https://request-a-quote-one.vercel.app |

### 3. Frontend (Vercel)

**Live Application:** https://request-a-quote-one.vercel.app

- **Branch:** `main`
- **Framework Preset:** Next.js
- **Root Directory:** `frontend`
- **Build Command:** Default
- **Output Directory:** Default
- **Install Command:** Default

Environment variable:

| Variable | Value |
| --- | --- |
| NEXT_PUBLIC_API_URL | https://request-a-quote.onrender.com |

The deployed frontend communicates with the Express REST API over HTTPS. Database credentials are stored exclusively in backend environment variables.

### Deployment Notes

- The Render free instance may spin down after inactivity, resulting in a slower initial request.
- All application data is fictional and intended for assessment purposes only.
- The application intentionally excludes authentication and quote submission workflows, as these are outside the assessment scope.
- Known dependency audit findings remain a maintenance consideration. Major dependency upgrades have not been applied to the verified assessment build.


## AI Assistance Disclosure

AI tools (Antigravity / Gemini) were used transparently during this project for architecture planning, code implementation across the frontend and backend, automated test creation, debugging (including Vitest module hoisting and cross-browser `<select>` styling), and drafting this documentation.
