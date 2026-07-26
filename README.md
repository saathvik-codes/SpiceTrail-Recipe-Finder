# SpiceTrail — Production-Ready Recipe Finder

SpiceTrail is a full-stack recipe application for searching TheMealDB, viewing
ingredient and preparation details, and saving user-specific favorites.

## Verified stack

- **Frontend:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Zod
- **Data:** MongoDB with Mongoose; TheMealDB public API
- **Authentication:** bcrypt password hashing and signed JWT sessions in
  `HttpOnly` cookies
- **Delivery:** Multi-stage Docker images and Docker Compose

## Implemented features

- Recipe search, detail pages, ingredient extraction, and responsive cards
- Registration, login, session restoration, and logout
- User-scoped favorite creation, listing, duplicate prevention, and deletion
- Saved-state synchronization on recipe detail pages
- Input validation, bounded request bodies, security headers, CORS allowlist,
  authentication rate limiting, centralized errors, and graceful shutdown
- Health endpoint at `GET /health`
- API integration tests using Supertest and an isolated in-memory MongoDB

## Local development

Copy the example environment files:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.local.example frontend/.env.local
```

Set a random `JWT_SECRET` of at least 32 characters, ensure MongoDB is running,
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
- `MONGODB_URI`
- `JWT_SECRET` (32+ random characters)
- `CORS_ORIGIN` (comma-separated exact frontend origins)

### Frontend

- `NEXT_PUBLIC_API_URL=https://<api-domain>/api/v1`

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
