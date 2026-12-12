# Deployment Research & Architecture

**Observation Date:** 2026-12-12  
**Target Stack:** Next.js App Router (`frontend/`) + Python FastAPI + SQLite (`backend/`)  

---

## 1. Hosting Architecture Overview

```text
[ User Browser ]
       │
       ▼ HTTPS
[ Vercel (Next.js App Router) ]
       │  NEXT_PUBLIC_API_BASE_URL (REST/JSON over HTTPS)
       ▼
[ Railway or Render (FastAPI + Uvicorn) ]
       │  Mounted Persistent Volume (/data/duolingo.db)
       ▼
[ SQLite Database File (WAL mode) ]
```

---

## 2. Hosting Platform Comparison for FastAPI + SQLite

| Platform | Persistent Storage Support | Free / Low-Cost Behavior | SQLite Suitability | Recommendation |
|---|---|---|---|---|
| **Vercel (Frontend)** | N/A (Stateless SSR/Edge) | Generous Hobby tier; automatic GitHub preview/prod deployments; zero-config Next.js App Router | Ideal for `frontend/` | **Primary Choice for Frontend** `[DOCUMENTED]` |
| **Railway (Backend)** | Persistent **Volumes** mountable at `/data` | Free/Trial tier supports small **0.5 GB volume**; sleeps after ~5–10 min idle; Hobby plan ($5/mo credit) supports continuous uptime + volume storage (~$0.15/GB/mo) `[DOCUMENTED]` | **Best free/low-cost SQLite option** because volume survives redeploys and container sleeps | **Primary Choice for Backend** `[DOCUMENTED]` |
| **Render (Backend)** | Persistent **Disks** mountable at `/var/data` | **Free tier has ephemeral filesystem ONLY** (wipes SQLite on every redeploy/restart) and spins down after 15 min idle (~50s cold start). Persistent Disk requires **Starter plan ($7/mo) + $0.25/GB/mo** `[DOCUMENTED]` | Only viable on paid Starter tier ($7+/mo); **unsafe on Free tier** because learner progress is lost on redeploy | **Secondary Choice (Paid Starter only)** `[DOCUMENTED]` |

> [!WARNING]
> **Critical Deployment Pitfall:** Deploying FastAPI + SQLite to Render's Free tier without a paid Persistent Disk will **wipe all learner XP, streaks, hearts, and lesson completions** on every deploy or container recycle. Use **Railway with a mounted Volume** (`/data`) or **Render Starter + Persistent Disk** (`/var/data`).

---

## 3. SQLite Production Configuration

Because SQLite runs inside a single-instance backend container with an attached block volume:

1. **Single-Worker Process:** Run Uvicorn with `--workers 1` (`uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1`) to avoid multi-process SQLite write lock contention.
2. **WAL Mode & Busy Timeout:** Enable on every SQLAlchemy connection via `connect` event listener:
   - `PRAGMA journal_mode=WAL;`
   - `PRAGMA synchronous=NORMAL;`
   - `PRAGMA foreign_keys=ON;`
   - `PRAGMA busy_timeout=5000;`
3. **Database Path via Environment Variable:**
   - Local dev: `DATABASE_URL=sqlite:///./duolingo.db`
   - Production (Railway/Render): `DATABASE_URL=sqlite:////data/duolingo.db` (4 slashes for absolute path `/data/duolingo.db`).
4. **Horizontal Scaling Constraint:** Services with mounted SQLite volumes cannot scale horizontally to >1 replica. This is completely acceptable for an SDE Fullstack Assignment demo.

---

## 4. Environment Variables

### Frontend (`frontend/.env.local` / Vercel Project Settings)

| Variable | Example Value | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `https://duolingo-api.up.railway.app` | Base URL for FastAPI REST endpoints |
| `NEXT_PUBLIC_APP_ENV` | `production` | Environment flag for debug overlays / simulated day controls |

### Backend (`backend/.env` / Railway or Render Service Variables)

| Variable | Example Value | Purpose |
|---|---|---|
| `DATABASE_URL` | `sqlite:////data/duolingo.db` | SQLite file path on mounted persistent volume |
| `CORS_ORIGINS` | `https://duolingo-clone.vercel.app,http://localhost:3000` | Comma-separated allowed frontend origins |
| `AUTO_SEED` | `true` | Automatically run idempotent seed script on empty DB startup |
| `ENVIRONMENT` | `production` | Controls docs exposure and logging verbosity |
| `PORT` | `8000` | Injected automatically by Railway/Render |

---

## 5. CORS Configuration (`backend/app/main.py`)

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,  # Exact Vercel URL + localhost:3000
    allow_credentials=False,                 # No cookies needed for simplified default-learner auth
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Learner-Id"],
)
```

---

## 6. Database Initialization, Migrations & Idempotent Seeding

To guarantee the live demo works out-of-the-box and survives container restarts without overwriting learner progress:

1. **Startup Sequence (`scripts/start.sh` or FastAPI lifespan):**
   - Ensure parent directory of SQLite DB exists (`mkdir -p /data`).
   - Run `alembic upgrade head` before starting Uvicorn.
   - Run `python -m app.seed` **idempotently**:
     - Check if `courses` table already has rows (`SELECT COUNT(*) FROM courses`).
     - If `0` rows: insert Spanish course, 3 units, 6 skills, 12 lessons, 60 exercises, default learner (`Alex`), seeded leaderboard users, initial completions, streak history, and achievements.
     - If `> 0` rows: skip seeding so existing learner progress is preserved across restarts!
2. **Health Check Endpoint:**
   - `GET /health` executes `SELECT 1` against SQLite and returns `{"status": "ok", "db": "connected", "course_count": N}` with HTTP `200` (or `503` on DB failure).

---

## 7. Deployment Commands

### Backend (Railway Dockerfile / Procfile)

```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["sh", "-c", "alembic upgrade head && python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1"]
```

### Frontend (Vercel)
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `.next`
- Install Command: `npm ci`

---

## 8. Production Verification Checklist

- [ ] `GET https://<backend>/health` returns `200 OK` with `db: connected`.
- [ ] Course learning path loads immediately on `https://<frontend>/learn` with zero manual setup.
- [ ] Completing a lesson persists new XP, streak increment, and unlocked node in SQLite.
- [ ] **Persistence Test:** Trigger a backend service restart/redeploy on Railway/Render, reload `/learn`, and verify the newly earned XP, streak, and unlocked lesson node remain intact.
- [ ] CORS preflight (`OPTIONS`) succeeds from the exact Vercel production domain (and preview URLs if configured).
- [ ] All seeded routes (`/learn`, `/lesson/[id]`, `/leaderboard`, `/profile`, `/quests`, `/shop`, `/settings`) load without console errors or mixed-content warnings.
