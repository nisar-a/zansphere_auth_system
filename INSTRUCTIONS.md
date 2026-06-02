# Zansphere Auth System — Instructions

Purpose
-------
This repository implements a simple, secure JWT-based user authentication service using Node.js, Express, MongoDB (Mongoose), JWTs and bcrypt. It provides register/login, a protected `/me` endpoint, refresh token rotation, and a small browser UI for manual testing.

Who this is for
----------------
- Engineers onboarding to the project
- QA or DevOps staff who need to run or deploy the service
- Product/PM stakeholders who want a high-level reference

Quick Start (developer)
-----------------------
Prerequisites:
- Node.js (v18+ recommended)
- npm or yarn
- A MongoDB URI (Atlas or local)

1. Copy `.env.example` to `.env` and fill values (especially `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).

2. Install dependencies and start the app:

```bash
npm install
npm start
```

3. Open the UI for manual testing at `http://localhost:5000` (serves `public/index.html`).

Important environment variables (see `.env.example`):
- `PORT` — server port (default 5000)
- `MONGODB_URI` — MongoDB connection string
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` — secrets for signing tokens
- `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` — token TTLs
- `CLIENT_URL` — allowed client origin for CORS

API Endpoints (summary)
-----------------------
- `POST /api/auth/register` — Register a new user. Body: `{ name, email, password }`.
- `POST /api/auth/login` — Login. Body: `{ email, password }`. Returns `accessToken` and `refreshToken`.
- `GET /api/auth/me` — Protected. Requires `Authorization: Bearer <accessToken>`. Returns user info.
- `POST /api/auth/refresh` — Rotate/refresh access token. Body: `{ refreshToken }`.
- `POST /api/auth/logout` — Invalidate refresh token. Body: `{ refreshToken }`.

UI
--
- `public/index.html` and `public/app.js` provide a minimal browser interface for register/login/refresh/logout and exercising the `/me` endpoint. Use it for manual acceptance tests.

Troubleshooting (common issues)
-------------------------------
- "MongoDB URI undefined" — Ensure `.env` contains `MONGODB_URI` and the app was restarted after changes.
- "bad auth : Authentication failed" — Verify Atlas user/password and URL-encode special characters (e.g., `@` → `%40`).
- "querySrv ENOTFOUND" — If using a DNS SRV connection string, ensure the hostname is correct and network allows DNS lookups.
- "EADDRINUSE" — Port already in use; stop the other process or change `PORT`.
- CSP/helmet blocking UI scripts — The UI uses external `public/app.js` to comply with CSP.

Security notes
--------------
- Keep `JWT_*_SECRET` values secret; store them in secure environment/secret manager in production.
- Rotate secrets periodically and when a breach is suspected.
- Rate-limit authentication endpoints in production (not included by default).
- Consider using HTTPS and HSTS in front of the app.

Deployment notes
----------------
- This project was deployed to Render at `https://zansphere-auth-system.onrender.com/`. For production, set environment variables in your hosting provider (do NOT commit `.env`).
- Use a managed secrets store rather than `.env` for production secrets.

Code map (important files)
--------------------------
- `server.js` — application bootstrap and middleware
- `config/db.js` — MongoDB connection
- `controllers/authController.js` — main auth logic
- `routes/authRoutes.js` — API routing
- `models/User.js` — Mongoose user model
- `utils/tokenUtils.js` — JWT helpers
- `middleware/authMiddleware.js` — protect routes
- `middleware/errorMiddleware.js` — centralized error handling
- `public/` — small browser UI

Next steps & recommendations
---------------------------
1. Add automated tests (Supertest + mongodb-memory-server) to cover the auth flow.
2. Add CI pipeline to run tests and linting on PRs (GitHub Actions suggested).
3. Add Dockerfile and `docker-compose.yml` for local reproducible development.
4. Harden production settings: rate limiting, stronger CSP, monitoring, and alerts.

Who to contact
--------------
Replace these with your company contacts. Suggested fields:
- Project owner: Nisar (github: nisar-a)

File: [INSTRUCTIONS.md](INSTRUCTIONS.md)

---
If you want, I can also add a `docs/` folder and expand this into a `GETTING_STARTED.md` and an automated `TESTS.md` next.
