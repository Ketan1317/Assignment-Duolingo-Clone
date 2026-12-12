# Duolingo Web App Clone (SDE Fullstack Assignment)

[Source repository](https://github.com/Ketan1317/Assignment-Duolingo-Clone) ? Live demo pending deployment authorization.

A full-stack functional clone of the **Duolingo** web application built with **Next.js (TypeScript)**, **Tailwind CSS**, **Motion**, **TanStack Query**, **Zod**, **Zustand**, **FastAPI**, **SQLAlchemy**, **Alembic**, and **SQLite**.

---

## 1. Project Overview & Key Features

### Learning Path (`/learn`)
- **Curriculum Hierarchy:** 1 Language Course (`English → Spanish`), 3 Units, 6 Skills, 12 Lessons, and **65 original Spanish exercises** across all 5 mandatory exercise types plus 5 Deepgram-powered speaking exercises (Lessons 1, 3, 5, 8, and 10).
- **Visual Node States:** Completed (gold + crown badge), Available (unit accent color + SVG concentric progress ring + bouncing `START` pill), and Locked nodes positioned dynamically along a sinusoidal S-curve zigzag path.
- **Interactive Controls:** Unit header banners with **Guidebook** grammar tips, **Node Popover** lesson previews, auto-scrolling to active progress, replayable completed lessons, and an interactive **Course Flag Switcher** (`Spanish` active + placeholder languages).

### Lesson Engine (`/lesson/[lessonId]` & `/lesson/practice`)
- **Reusable Polymorphic Renderer:** Single `<ExerciseRenderer />` engine driving 6 database-backed exercise types from SQLite:
  1. **Multiple Choice** (illustrated icon cards + `1–4` keyboard shortcuts)
  2. **Word Bank Translation** (tappable tiles leaving placeholder slots + `Backspace` removal + duplicate-word ID safety)
  3. **Match Pairs** (2-column pairs + `1–8` keyboard shortcuts + editable lettered pairs checked by the server on submission)
  4. **Fill in the Blank** (live inline blank preview + `1–4` selection)
  5. **Type the Answer** (Spanish accent helper bar `á é í ó ú ü ñ ¿ ¡` + case/punctuation/diacritic/typo-tolerant server validation)
  6. **Speaking Exercise (Deepgram STT)** (browser `MediaRecorder` capture with Web Audio silence guard, 10s recording limit, backend-only Deepgram `nova-2` transcription mapped by active course language, Retry & `"Can't speak now"` fallback skip, and punctuation/accent/typo-tolerant server answer matching)
- **Complete Lesson Lifecycle:** `16px` animated progress bar with `3px` shine, signature green/red feedback banners (`140px`), mistake retry queue, heart deduction (`0` hearts triggers Out-of-Hearts Modal), quit confirmation, `sessionStorage` page-refresh resume, Web Audio API feedback chimes, normal/slow Web Speech API (`es-ES`) pronunciation buttons, and deduplicated `canvas-confetti` celebrations (`lessonComplete`, `perfectScore`, `achievementUnlock`, `streakMilestone`, `dailyGoalComplete`, `legendaryComplete`) respecting `prefers-reduced-motion`.

### Gamification & Supporting Pages
- **Persistent SQLite Gamification:** Total XP, weekly XP, configurable Daily XP Goals (`10/20/30/50`), timezone-aware streaks, longest streak, 5-Heart system with 30-minute lazy regeneration, Practice Refill, Timed XP Blitz (`60s` challenge), mocked Gems (`250`), and 6 server-evaluated Achievements.
- **Dedicated Pages:** `/learn`, `/practice` (Practice Hub), `/leaderboard` (Silver League with Promotion/Demotion zones), `/quests`, `/shop` (Heart refill + Super Duolingo / Streak Freeze placeholders), `/profile` (7-day XP chart + Achievements), and `/settings` (Daily Goal, Sound, Dark Mode toggle, Streak Day Simulator, and placeholders).

### Public Landing Page (`/`)
The root route is an original, responsive introduction to the learning demo. It uses custom illustrations and subtle reduced-motion-aware movement, links learners to `/learn`, and marks the single seeded Spanish course as available while other course options are clearly labeled “Coming soon.” The site is an independent educational assignment and is not affiliated with Duolingo; it does not use Duolingo logos, mascots, or marketing copy.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend (`frontend/`)** | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Motion (`motion/react`), TanStack Query v5, Zustand, `canvas-confetti`, Lucide React |
| **Backend (`backend/`)** | Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Alembic, SQLite (WAL mode + foreign keys), Deepgram REST API (`httpx`) |
| **Testing** | `pytest` + FastAPI `TestClient` (29 automated tests), Next.js `tsc`/`next build`, ESLint, Prettier, Vitest (12 unit tests) |

---

## 3. Repository Structure

```text
.
├── backend/
│   ├── alembic/                 # Database schema migrations
│   ├── app/
│   │   ├── routers/             # Thin HTTP route handlers
│   │   ├── core/                # Config & SQLite WAL database setup
│   │   ├── models/              # SQLAlchemy ORM models (15 tables)
│   │   ├── schemas/             # Pydantic v2 request/response schemas
│   │   ├── services/            # Business logic (lesson, exercise checkers, gamification, path, leaderboard, achievements)
│   │   ├── repositories/        # SQLAlchemy queries and persistence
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
│   │   └── features/            # Zod contracts, inferred types, API operations and hooks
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
|  (Vercel / :3000) |    Feature hooks + Zod  |     (Railway / :8000)         |
+-------------------+                            +---------------+---------------+
        |                                                        |
        +--> Zustand (Theme, Toasts, Modals)                     v
        +--> Web Audio / Web Speech API          +-------------------------------+
                                                 |  Domain Services Layer        |
                                                 |  - path_service               |
                                                 |  - lesson_service             |
                                                 |  - exercise_checkers          |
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
| `system_clock_state` | Persisted day offset for streak testing | Reset through the development clock endpoint |

## 6. Core Business Logic

- **Server-Authoritative Validation:** Correct answers (`is_correct`, `accepted_answers_json`) are never sent to the browser. `POST /api/attempts/{id}/answers` evaluates submissions server-side and requires a per-attempt `idempotency_key` so retries never deduct duplicate hearts.
- **Type-the-Answer Normalization:** Lowercases, trims, collapses whitespace, strips punctuation (`.,!?¡¿'"`), accepts accent-stripped (`NFKD`) equivalents with a gentle accent reminder, and permits Levenshtein distance `<= 1` on words `>= 5` characters.
- **Hearts & Regeneration:** Standard mistakes deduct `1` heart (`0` fails the session and opens the Out-of-Hearts Modal). Time-based regeneration restores `+1` heart every 30 minutes lazily on read (`last_heart_lost_at`). Practice sessions bypass heart deduction and restore `+1` heart on completion.
- **Streak & XP Safety:** Streak increments once per local calendar day (`diff == 1` increments, `diff == 0` preserves, `diff > 1` resets to `1`). Lesson completion wraps progress updates, next-lesson unlocking (`global_order + 1`), XP ledger inserts, and achievement checks in a single SQLite commit.

---

Timed practice stores a UTC deadline on the attempt. Resume returns the remaining whole seconds rounded up. Answers and completion at or after 60 seconds fail with HTTP 409 and code `ATTEMPT_NOT_ACTIVE`. No XP or heart is awarded on expiry. Press Continue after the final answer before time runs out. Completed attempts can replay their receipt. Only the start endpoint selects timed mode. Older attempts have no deadline and earn no timed bonus. Word banks and pair submissions accept up to 64 entries.

A lesson requires a correct answer for every assigned exercise. Wrong answers go to the back of the queue. Each new answer gets its own key so a missed exercise can be retried. Standard lessons use the seeded XP reward. Practice awards 10 XP, timed practice adds 10 XP, and perfect completion adds 5 XP. A skill is complete when all its lessons are complete.


### Bonus modes

- **Spanish listening challenge.** Open Sounds and start a round to hear five words and choose between two similar spellings. Use normal or slow browser playback. Skipped and incorrect prompts return at the end of the round, with no heart cost. Solving all five awards 10 XP once per attempt. The challenge leaves course progress and hearts as they were.

- **Responsive navigation.** A desktop sidebar, compact tablet navigation and mobile bottom tabs share the learning path. Mobile tabs reserve space for the device safe area, and the More menu closes with Escape or an outside tap.
- **Weekly leagues.** Rankings use persisted daily XP for the Sunday-to-Sunday UTC date window. The board displays up to 25 learners per page and shows your rank throughout. Opening the board in a new week advances the previous week's active top three and moves the bottom two down in leagues with at least six learners. New cohorts and skipped weeks initialize without promotion. The seed supplies historical activity for example learners.
- **Badges.** Profile shows four persistent achievements covering 100 XP, a seven-day streak, Unit 1 completion and a perfect lesson. Progress bars show how close each badge is to unlocking. Newly earned badges appear on the completion screen.
- **Appearance and audio.** Settings offers Light, Dark and System. The selection is stored in the browser and applied before first paint. Exercise prompts with audio offer 1× and 0.65× playback. The browser prefers an es-ES voice, then another Spanish voice, and can use its default voice selection if the voice list is empty. Playback failure displays a message and leaves the prompt visible. Speaking exercises use the existing Deepgram integration.
- **Timed practice.** The 60-second XP Blitz orders sampled exercises from recognition to production and uses the server's stored deadline. Confirming End Session closes the attempt on the server. A retry starts a new attempt.
- **Legendary.** Complete every lesson in a skill, then open its first node to start a challenge with text and audio hints disabled. It draws up to eight exercises from the skill's typed answers, word banks and matching pairs. One mistake ends the attempt and preserves hearts. A perfect run awards 40 XP once and marks the node with a trophy. Existing course capstones still use their standard lesson progression.

Run `alembic upgrade head` before starting the updated backend. The listening migration adds exercise and attempt flags. With automatic seeding disabled, run `python -m app.seed` after upgrading to add the listening questions.

## 7. API Overview

Use the returned `session_id` as `{attempt_id}`. Errors follow `{"error":{"code":"LESSON_LOCKED","message":"..."}}`. The browser validates input with Zod, sends requests through `src/lib/api-client.ts`, and checks successful responses against feature schemas. FastAPI validates requests, services apply rules, and repositories handle SQLAlchemy queries.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | DB health & seeded course count |
| `GET` | `/api/me` | Learner summary + lazy heart regeneration |
| `PATCH` | `/api/me/settings` | Update daily XP goal, sound toggle, timezone |
| `GET` | `/api/course/path` | Units, skills, lessons, lock/unlock status, progress % |
| `POST` | `/api/lessons/{lesson_id}/attempts` | Start standard lesson (`403` locked, `409` out of hearts) |
| `POST` | `/api/practice/attempts?timed=false\|true` | Start 5-exercise Heart Refill or 60s Timed XP Blitz |
| `POST` | `/api/listening/attempts` | Start a five-question Spanish listening round |
| `GET` | `/api/attempts/{attempt_id}` | Resume in-progress lesson after refresh |
| `POST` | `/api/attempts/{attempt_id}/answers` | Validate answer & update hearts idempotently |
| `POST` | `/api/attempts/{attempt_id}/speech/transcribe` | Upload mic audio (`multipart/form-data`, max 2 MB / 10s / 15 calls per attempt) for backend Deepgram STT transcription |
| `POST` | `/api/attempts/{attempt_id}/speaking/{exercise_id}/skip` | Gracefully mark a speaking exercise skipped when mic/speech is unavailable without losing a heart |
| `POST` | `/api/attempts/{attempt_id}/complete` | Finalize lesson, award XP, update streak & unlock next node |
| `POST` | `/api/hearts/refill` | Refill hearts with mocked gems (`50`) or practice |
| `GET` | `/api/leaderboard` | Weekly standings with `limit` (1–100, default 25) and `offset` (default 0) |
| `GET` | `/api/profile` | Profile stats, 7-day XP history, achievements |
| `POST` | `/api/dev/clock` | Shift the clock by `offset_days` or restore real time with `reset: true` (development only) |

---

## 8. Local Setup & Testing Instructions

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt -r requirements-dev.txt
copy .env.example .env   # or cp .env.example .env
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload --port 8000
```
Run Alembic before starting the API on a new database. Existing versioned databases upgrade with `alembic upgrade head`. For older databases created directly by SQLAlchemy, first back up SQLite and compare schema metadata. Only stamp revision `4a37fa7b1640` if the database already matches that revision, including the clock table and daily activity index. Then upgrade to `b7ac823ef421` for the nullable practice deadline.

Run backend tests:
```bash
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend
```bash
cd frontend
npm ci
copy .env.example .env.local   # or cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000/learn`.

Verify frontend production build & lint:
```bash
cd frontend
npm run typecheck && npm test && npm run format:check && npm run lint && npm run build
```

---

## 9. Deployment Instructions (Vercel + Railway)

1. **Backend (Railway):**
   - Root directory: `backend`
   - Attach a **Persistent Volume** mounted at `/data` (required so SQLite survives redeploys; avoid ephemeral free tiers such as Render Free without disk).
   - Set environment variables: `ENVIRONMENT=production`, `DATABASE_URL=sqlite:////data/duolingo.db`, `CORS_ORIGINS=https://<your-vercel-domain>`, `AUTO_SEED=true`.
   - Start command (from `backend/Dockerfile`): `alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1`.
   - Use one replica. The API seeds an empty database at startup when `AUTO_SEED=true`. Keep the database, WAL and shared memory files together on the mounted volume. Use SQLite backup before schema changes.
   - Configure the health check at `/health`. Confirm a positive course count, allowed and rejected CORS origins, a disabled dev clock, and retained XP after a restart and redeploy. The Docker image alone cannot guarantee persistence.
2. **Frontend (Vercel):**
   - Root directory: `frontend`
   - Set `NEXT_PUBLIC_API_BASE_URL=https://<your-railway-domain>`.

---

## 10. Assumptions & Limitations

Local production-mode checks covered migrations, seeding, CORS, clock restrictions and SQLite restart persistence. Chrome completed lesson 3 at 1440, 768 and 375 CSS pixels. Docker Engine was unavailable and hosted checks remain pending. This is a shared demo. Any visitor can mutate the default learner. CORS controls browser access and does not authenticate requests.

- **Default Learner Session:** Assumes a single pre-seeded learner (**Alex Rivera**: `340 XP`, `3-day streak`, `45/50 Daily XP`, `4/5 Hearts`, `250 Gems`) per the assignment's simplified authentication allowance.
- **Mocked / Placeholder Features:** Streak Freeze, Super Duolingo purchases, Friends Quests, and non-Spanish courses are intentionally presented as `"Coming Soon"` / mocked placeholders. Speaking exercises require `DEEPGRAM_API_KEY` configured in `backend/.env` (kept strictly server-side; learners without mic access can use `"Can't speak now"` to skip cleanly).
- **Speech Guardrails & Confetti:** Speaking uploads enforce `256B`–`2MB` audio payloads, a `10s` recording cap, `12s` Deepgram timeout, and `15` transcriptions per attempt (`HTTP 429` if exceeded); active course language selects the Deepgram language (`es` for Spanish). Celebrations use `canvas-confetti` with mobile scaling (`0.6x`), `prefers-reduced-motion` suppression, and `sessionStorage` deduplication so page refreshes do not replay bursts.
- **Audio:** Sound effects are synthesized cleanly via Web Audio API, and Spanish pronunciation uses the browser's `window.speechSynthesis` (`es-ES`) where available with silent fallback.
