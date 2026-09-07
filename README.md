# GearGuard Production Web App

A production-oriented rewrite of the uploaded GearGuard maintenance module using **HTML, CSS, vanilla JavaScript, Node.js, Express, and SQLite (`db.js`)**.

## Features
- JWT authentication with bcrypt password hashing
- Manager/technician authorization
- Equipment CRUD with status, asset tag, team and location
- Team management
- Maintenance request Kanban workflow
- Dashboard KPIs and recent work
- REST API under `/api/*`
- SQLite persistence with WAL + foreign keys + indexes
- Request validation with Zod
- Helmet security headers, CORS, compression, rate limiting, structured logging
- Responsive mobile UI
- No frontend framework required

## Run
```bash
npm install
copy .env.example .env   # Windows
# cp .env.example .env   # macOS/Linux
npm start
```
Open `http://localhost:3000`.

### Demo accounts
- Manager: `admin@gearguard.local` / `Admin@12345`
- Technician: `tech@gearguard.local` / `Tech@12345`

**Change the demo passwords and JWT_SECRET before deployment.**

## Production checklist
1. Set a strong random `JWT_SECRET` and `NODE_ENV=production`.
2. Restrict `CORS_ORIGIN` to the actual origin.
3. Put Express behind HTTPS/reverse proxy (Nginx, Caddy, or managed platform).
4. Back up `data/gearguard.db`; for multi-instance/high-scale deployments, move persistence to PostgreSQL.
5. Add centralized logs/metrics and automated backups.
6. Disable or replace seeded demo credentials before public release.
