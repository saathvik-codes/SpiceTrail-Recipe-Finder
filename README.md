# SpiceTrail — Production-Ready Recipe Finder

SpiceTrail is a full-stack recipe application for searching TheMealDB, viewing
ingredient and preparation details, and saving user-specific favorites.

## Verified stack

- **Frontend:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Zod
- **Data:** PostgreSQL 17 with server-side session records; normalized multi-provider recipe search using
  TheMealDB and DummyJSON
- **Authentication:** bcrypt password hashing and signed JWT sessions in
  `HttpOnly` cookies
- **Delivery:** Multi-stage Docker images and Docker Compose

## Implemented features

- Live recipe discovery with random inspiration and provider-driven category,
  cuisine, and main-ingredient collections
- Dish search, polished recipe detail pages, measured ingredient extraction,
  step-by-step methods, source attribution, and optional how-to video links
- Responsive editorial UI using Google Fonts (Manrope and Fraunces) with robust
  system fallbacks, accessible states, compact mobile navigation, and loading skeletons
- Registration, login, session restoration, and logout
- WebAuthn/passkey registration and passwordless login, including supported
  platform cross-device and QR handoff flows
- User-scoped favorite creation, listing, duplicate prevention, and deletion
- PostgreSQL-backed weekly meal planner with breakfast, lunch, and dinner slots,
  week navigation, recipe-to-plan actions, replacement, and removal
- Saved-state synchronization on recipe detail pages
- Input validation, bounded request bodies, security headers, CORS allowlist,
  authentication rate limiting, centralized errors, and graceful shutdown
- Health endpoint at `GET /health`
- API integration tests using Supertest and an isolated PostgreSQL-compatible database

## Local development

Copy the example environment files:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.local.example frontend/.env.local
```

Set a random `JWT_SECRET` of at least 32 characters, ensure PostgreSQL is running,
then start each service:

```powershell
cd backend
npm ci
npm run dev
```

```powershell
cd frontend
npm ci
npm run dev
```

The web app runs on `http://localhost:3000` and the API on
`http://localhost:4000`.

Recipe discovery works without an API credential through TheMealDB and
DummyJSON, with provider IDs normalized and duplicate dish names removed. Accounts
and saved recipes require the backend, a running PostgreSQL instance, and the
backend environment variables below.

## Verification

```powershell
cd backend
npm test
npm run build
npm audit --omit=dev

cd ../frontend
npm run build
npm audit --omit=dev
```

The test suite covers health/security headers, validation, normalized
registration, `HttpOnly` sessions, authorization, favorite lifecycle,
duplicate prevention, and unsafe URL rejection.

## Production deployment

Deploy `frontend/` and `backend/` as separate services or use
`docker-compose.yml`. Required production variables:

### Backend

- `NODE_ENV=production`
- `DATABASE_URL`
- `JWT_SECRET` (32+ random characters)
- `CORS_ORIGIN` (comma-separated exact frontend origins)
- `WEBAUTHN_RP_ID` (production domain without protocol)
- `WEBAUTHN_ORIGIN` (exact HTTPS frontend origin)

### Frontend

- `NEXT_PUBLIC_API_URL=https://<api-domain>/api/v1`
- `NEXT_PUBLIC_SITE_URL=https://<frontend-domain>`

## Recipe data scope

The app reads recipe and catalog data at runtime instead of shipping a
hardcoded recipe list. Search results from TheMealDB and DummyJSON are
normalized and deduplicated by dish name. Cuisine filters are derived only
from collections that contain real recipes, avoiding empty advertised
categories. Neither public provider claims to contain every recipe ever
created. `frontend/src/lib/mealdb.ts` is the single provider boundary, so a
licensed catalog can be added without rewriting the UI.

The backend session cookie uses `Secure`, `HttpOnly`, and `SameSite=None` in
production so the frontend and API may run on different HTTPS domains.

## API

| Method | Path | Authentication | Description |
|---|---|---|---|
| GET | `/health` | No | Service health |
| POST | `/api/v1/auth/register` | No | Create account and session |
| POST | `/api/v1/auth/login` | No | Start session |
| GET | `/api/v1/auth/me` | Cookie | Restore session |
| POST | `/api/v1/auth/logout` | No | Clear session |
| GET | `/api/v1/favorites` | Cookie | List current user's favorites |
| POST | `/api/v1/favorites` | Cookie | Save recipe |
| DELETE | `/api/v1/favorites/:mealId` | Cookie | Remove recipe |
| GET | `/api/v1/meal-plan?from=YYYY-MM-DD&to=YYYY-MM-DD` | Cookie | List planned meals in a date range |
| PUT | `/api/v1/meal-plan` | Cookie | Create or replace a planned meal slot |
| DELETE | `/api/v1/meal-plan/:date/:slot` | Cookie | Remove a planned meal |
