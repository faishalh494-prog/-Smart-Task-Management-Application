# Smart Task Management Application

Full-stack task manager with per-user accounts, built as a phase-driven project.

| Layer    | Tech |
|----------|------|
| Frontend | React 18 + Vite, React Router, Axios |
| Backend  | Node.js + Express, JWT auth, express-validator |
| Database | PostgreSQL (Supabase-compatible) via pg |
| Security | bcryptjs password hashing, JWT, owner-scoped queries, helmet |

## Structure
- `client/` – React dashboard (white theme, responsive)
- `server/` – Express REST API
- `server/db/schema.sql` – Users & Tasks tables

## Setup (local)
1. **Database** – create a PostgreSQL database (or use Supabase), then run `server/db/schema.sql`.
2. **Server** – copy `server/.env.example` → `server/.env` (set `DATABASE_URL`, `JWT_SECRET`), then:
   ```bash
   cd server && npm install && npm run dev
   ```
3. **Client** – copy `client/.env.example` → `client/.env`, then:
   ```bash
   cd client && npm install && npm run dev
   ```
4. Open http://localhost:5173

## Deploy to Render (Blueprint)
The repo root contains `render.yaml` — one free web service (serves the React build
and the API from a single Node process) plus one free PostgreSQL database.

1. On [Render](https://dashboard.render.com): **New + → Blueprint** → select this repository.
2. Render reads `render.yaml` and provisions both resources — click **Apply**.
3. The schema (`server/db/schema.sql`) must be applied once to the Render database:
   use the Render dashboard **PSQL console** and paste the SQL file contents.

> Note: Render's free PostgreSQL expires after 30 days; upgrade the instance or export
> data before then to keep it running for free-tier refresh.

## API
| Method | Route                | Auth | Purpose |
|--------|----------------------|------|---------|
| POST   | /api/auth/register   | –    | Create account |
| POST   | /api/auth/login      | –    | Login, returns JWT |
| POST   | /api/auth/logout     | –    | Logout |
| GET    | /api/tasks           | ✔    | List my tasks |
| POST   | /api/tasks           | ✔    | Create task |
| PUT    | /api/tasks/:id       | ✔    | Edit task (owner only) |
| PATCH  | /api/tasks/:id/status| ✔    | Update status |
| DELETE | /api/tasks/:id       | ✔    | Delete task (owner only) |
