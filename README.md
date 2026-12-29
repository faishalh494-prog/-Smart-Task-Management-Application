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

## Setup
1. **Database** – create a Supabase/PostgreSQL project, then run `server/db/schema.sql` in the SQL editor.
2. **Server** – copy `server/.env.example` → `server/.env` (set `DATABASE_URL`, `JWT_SECRET`), then:
   ```bash
   cd server && npm install && npm run dev
   ```
3. **Client** – copy `client/.env.example` → `client/.env`, then:
   ```bash
   cd client && npm install && npm run dev
   ```
4. Open http://localhost:5173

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
