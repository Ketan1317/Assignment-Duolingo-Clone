# Duolingo Web App Clone (SDE Fullstack Assignment)

A production-quality, full-stack functional clone of the **Duolingo** web application built with **Next.js (TypeScript)**, **Tailwind CSS**, **Motion**, **TanStack Query**, **Zustand**, **FastAPI**, **SQLAlchemy**, **Alembic**, and **SQLite**.

---

## 1. Project Overview & Key Features

### Learning Path (`/learn`)
- **Curriculum Hierarchy:** 1 Language Course (`English → Spanish`), 3 Units, 6 Skills, 12 Lessons, and **60 original Spanish exercises** across all 5 mandatory exercise types.
- **Visual Node States:** Completed (gold + crown badge), Available (unit accent color + SVG concentric progress ring + bouncing `START` pill), and Locked nodes positioned dynamically along a sinusoidal S-curve zigzag path.
- **Interactive Controls:** Unit header banners with **Guidebook** grammar tips, **Node Popover** lesson previews, auto-scrolling to active progress, replayable completed lessons, and an interactive **Course Flag Switcher** (`Spanish` active + placeholder languages).

### Lesson Engine (`/lesson/[lessonId]` & `/lesson/practice`)
- **Reusable Polymorphic Renderer:** Single `<ExerciseRenderer />` engine driving all 5 mandatory exercise types from SQLite:
  1. **Multiple Choice** (illustrated icon cards + `1–4` keyboard shortcuts)
  2. **Word Bank Translation** (tappable tiles leaving placeholder slots + `Backspace` removal + duplicate-word ID safety)
  3. **Match Pairs** (2-column pairs + `1–8` keyboard shortcuts + instant match fade & mismatch shake)
  4. **Fill in the Blank** (live inline blank preview + `1–4` selection)
  5. **Type the Answer** (Spanish accent helper bar `á é í ó ú ü ñ ¿ ¡` + case/punctuation/diacritic/typo-tolerant server validation)
- **Complete Lesson Lifecycle:** `16px` animated progress bar with `3px` shine, signature green/red feedback banners (`140px`), mistake retry queue, heart deduction (`0` hearts triggers Out-of-Hearts Modal), quit confirmation, `sessionStorage` page-refresh resume, Web Audio API feedback chimes, optional Web Speech API (`es-ES`) pronunciation, and celebratory confetti completion summary.

### Gamification & Supporting Pages
- **Persistent SQLite Gamification:** Total XP, weekly XP, configurable Daily XP Goals (`10/20/30/50`), timezone-aware streaks, longest streak, 5-Heart system with 30-minute lazy regeneration, Practice Refill, Timed XP Blitz (`60s` challenge), mocked Gems (`250`), and 6 server-evaluated Achievements.
- **Dedicated Pages:** `/learn`, `/practice` (Practice Hub), `/leaderboard` (Silver League with Promotion/Demotion zones), `/quests`, `/shop` (Heart refill + Super Duolingo / Streak Freeze placeholders), `/profile` (7-day XP chart + Achievements), and `/settings` (Daily Goal, Sound, Dark Mode toggle, Streak Day Simulator, and placeholders).

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend (`frontend/`)** | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Motion (`motion/react`), TanStack Query v5, Zustand, Lucide React |
| **Backend (`backend/`)** | Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Alembic, SQLite (WAL mode + foreign keys) |
| **Testing** | `pytest` + FastAPI `TestClient` (11 automated unit & integration tests), Next.js `tsc`/`next build`, ESLint, Playwright browser E2E |

---

## 3. Repository Structure

```text
.
├── backend/
│   ├── alembic/                 # Database schema migrations
│   ├── app/
│   │   ├── api/routes/          # Thin HTTP route handlers
│   │   ├── core/                # Config & SQLite WAL database setup
│   │   ├── models/              # SQLAlchemy ORM models (12 tables)
│   │   ├── schemas/             # Pydantic v2 request/response schemas
│   │   ├── services/            # Business logic (lesson, validator, gamification, path, leaderboard, achievements)
│   │   ├── main.py              # FastAPI app, CORS, exception handlers, lifespan
│   │   └── seed.py              # Idempotent 60-exercise Spanish curriculum & learner seeder
│   ├── tests/                   # Automated pytest suites
│   ├── Dockerfile               # Single-worker container configuration
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/                 # App Router pages ((main)/learn, practice, leaderboard, quests, shop, profile, settings, lesson/)
│   │   ├── components/          # AppShell, ZigzagPath, LessonPlayer, 5 Exercise renderers, DuoIcons, Modals
│   │   ├── lib/                 # Typed API client & Web Audio / TTS helpers
│   │   ├── stores/              # Zustand client UI store (theme, modals, toasts)
│   │   └── types/               # Strict TypeScript API contracts
│   └── package.json
├── research/                    # Product audit, UI/UX analysis, design tokens, diagrams & acceptance audit
├── .env.example                 # Root environment variable template
└── .gitignore
```

---

## 4. Architecture Diagram

```text
+-------------------+        HTTPS / JSON        +-------------------------------+
|   Next.js 16 UI   |  <---------------------->  |   FastAPI Modular Monolith    |
|  (Vercel / :3000) |    TanStack Query + Fetch  |     (Railway / :8000)         |
+-------------------+                            +---------------+---------------+
        |                                                        |
        +--> Zustand (Theme, Toasts, Modals)                     v
        +--> Web Audio / Web Speech API          +-------------------------------+
                                                 |  Domain Services Layer        |
                                                 |  - path_service               |
                                                 |  - lesson_service             |
                                                 |  - validator_service          |
                                                 |  - gamification_service       |
                                                 |  - leaderboard_service        |
                                                 |  - achievement_service        |
                                                 +---------------+---------------+
                                                                 |
                                                                 v
                                                 +-------------------------------+
                                                 | SQLite (WAL + Foreign Keys)   |
                                                 | Persistent Volume /data/*.db  |
                                                 +-------------------------------+
```

---

## 5. Database ER Diagram & Schema

```text
courses 1──* units 1──* skills 1──* lessons 1──* exercises 1──* exercise_options
   │                                    │
   │                                    ├──* lesson_sessions 1──* exercise_attempts
   │                                    │
   └─────────* users *──────────────────┴──* user_lesson_progress
                 │
                 ├──* daily_activity
                 ├──* xp_transactions (UNIQUE session_id + source)
                 └──* user_achievements *──1 achievements
```

| Table | Purpose | Key Constraints |
|---|---|---|
| `courses`, `units`, `skills`, `lessons` | Normalized curriculum hierarchy | `UNIQUE(course_id, order_index)`, `UNIQUE(global_order)` |
| `exercises`, `exercise_options` | Polymorphic prompts & choices/tokens/pairs | `CHECK(exercise_type IN (...))`, `CHECK(side IN ('left','right'))` |
| `users` | Default learner + seeded Silver League cohort | `CHECK(hearts BETWEEN 0 AND 5)`, `CHECK(daily_xp_goal IN (10,20,30,50))` |
| `user_lesson_progress` | Per-lesson lock/available/completed state | `UNIQUE(user_id, lesson_id)` |
| `lesson_sessions`, `exercise_attempts` | Refresh-safe active runs & attempt audit log | `UNIQUE(session_id, idempotency_key)` prevents double heart loss |
| `daily_activity`, `xp_transactions` | Daily goal rollups & immutable XP ledger | `UNIQUE(user_id, activity_date)`, `UNIQUE(session_id, source)` prevents double XP |
| `achievements`, `user_achievements` | Badge catalog & unlock progress | `UNIQUE(user_id, achievement_id)` |

---

## 6. Core Business Logic

- **Server-Authoritative Validation:** Correct answers (`is_correct`, `accepted_answers_json`) are never sent to the browser. `POST /api/sessions/{id}/answer` evaluates submissions server-side and requires a per-attempt `idempotency_key` so retries never deduct duplicate hearts.
- **Type-the-Answer Normalization:** Lowercases, trims, collapses whitespace, strips punctuation (`.,!?¡¿'"`), accepts accent-stripped (`NFKD`) equivalents with a gentle accent reminder, and permits Levenshtein distance `<= 1` on words `>= 5` characters.
- **Hearts & Regeneration:** Standard mistakes deduct `1` heart (`0` fails the session and opens the Out-of-Hearts Modal). Time-based regeneration restores `+1` heart every 30 minutes lazily on read (`last_heart_lost_at`). Practice sessions bypass heart deduction and restore `+1` heart on completion.
- **Streak & XP Safety:** Streak increments once per local calendar day (`diff == 1` increments, `diff == 0` preserves, `diff > 1` resets to `1`). Lesson completion wraps progress updates, next-lesson unlocking (`global_order + 1`), XP ledger inserts, and achievement checks in a single SQLite commit.

---

## 7. API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | DB health & seeded course count |
| `GET` | `/api/me` | Learner summary + lazy heart regeneration |
| `PATCH` | `/api/me/settings` | Update daily XP goal, sound toggle, timezone |
| `GET` | `/api/course/path` | Units, skills, lessons, lock/unlock status, progress % |
| `POST` | `/api/lessons/{lesson_id}/start` | Start standard lesson (`403` locked, `409` out of hearts) |
| `POST` | `/api/practice/start?timed=false\|true` | Start 5-exercise Heart Refill or 60s Timed XP Blitz |
| `GET` | `/api/sessions/{session_id}` | Resume in-progress lesson after refresh |
| `POST` | `/api/sessions/{session_id}/answer` | Validate answer & update hearts idempotently |
| `POST` | `/api/sessions/{session_id}/complete?timed=false\|true` | Finalize lesson, award XP, update streak & unlock next node |
| `POST` | `/api/hearts/refill` | Refill hearts with mocked gems (`50`) or practice |
| `GET` | `/api/leaderboard` | Ranked Silver League standings |
| `GET` | `/api/profile` | Profile stats, 7-day XP history, achievements |
| `POST` | `/api/dev/simulate-day` | Shift activity dates back to test daily streak transitions |

---

## 8. Local Setup & Testing Instructions

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # or cp .env.example .env
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload --port 8000
```
Run backend tests:
```bash
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend
```bash
cd frontend
npm install
copy .env.example .env.local   # or cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000/learn`.

Verify frontend production build & lint:
```bash
cd frontend
npm run build && npm run lint
```

---

## 9. Deployment Instructions (Vercel + Railway)

1. **Backend (Railway):**
   - Root directory: `backend`
   - Attach a **Persistent Volume** mounted at `/data` (required so SQLite survives redeploys; avoid ephemeral free tiers such as Render Free without disk).
   - Set environment variables: `DATABASE_URL=sqlite:////data/duolingo.db`, `CORS_ORIGINS=https://<your-vercel-domain>`, `AUTO_SEED=true`.
   - Start command (from `backend/Dockerfile`): `alembic upgrade head && python -m app.seed && uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1`.
2. **Frontend (Vercel):**
   - Root directory: `frontend`
   - Set `NEXT_PUBLIC_API_BASE_URL=https://<your-railway-domain>`.

---

## 10. Assumptions & Limitations

- **Default Learner Session:** Assumes a single pre-seeded learner (**Alex Rivera**: `340 XP`, `5-day streak`, `45/50 Daily XP`, `4/5 Hearts`, `250 Gems`) per the assignment's simplified authentication allowance.
- **Mocked / Placeholder Features:** Speaking exercises, Streak Freeze, Super Duolingo purchases, Friends Quests, and non-Spanish courses are intentionally presented as `"Coming Soon"` / mocked placeholders.
- **Audio:** Sound effects are synthesized cleanly via Web Audio API, and Spanish pronunciation uses the browser's `window.speechSynthesis` (`es-ES`) where available with silent fallback.
