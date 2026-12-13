# Duolingo Web App Clone (SDE Fullstack Assignment)

[Source repository](https://github.com/Ketan1317/Assignment-Duolingo-Clone) ? Live demo pending deployment authorization.

A full-stack functional clone of the **Duolingo** web application built with **Next.js (TypeScript)**, **Tailwind CSS**, **Motion**, **TanStack Query**, **Zod**, **Zustand**, **FastAPI**, **SQLAlchemy**, **Alembic**, and **SQLite**.

---

## 1. Project Overview & Key Features

### Learning Path (`/learn`)
- **Curriculum hierarchy.** One English-to-Spanish course, **5 levels with 7 chapters each**, 38 skills, 44 lessons, and 231 original exercises. This includes 220 exercises across the five core types, 5 speaking exercises, and 6 standalone listening prompts.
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
- **Persistent SQLite Gamification:** Total XP, weekly XP, configurable Daily XP Goals (`10/20/30/50`), timezone-aware streaks, longest streak, 5-Heart system with 30-minute lazy regeneration, Practice Refill, Timed XP Blitz (`60s` challenge), mocked Gems (`250`), and 4 server-evaluated Achievements.
- **Dedicated Pages:** `/learn`, `/practice` (Practice Hub), `/leaderboard` (Silver League with Promotion/Demotion zones), `/quests`, `/shop` (Heart refill + subscription / Streak Freeze placeholders), `/profile` (7-day XP chart + Achievements), and `/settings` (persisted lesson preferences and daily goal, local theme selection, development-only streak simulator, and placeholders).

### Public Landing Page (`/`)
The landing page introduces the learning demo, links to `/learn`, and marks Spanish as the playable course. This is an unofficial educational project. Duolingo branding, including the displayed wordmark and browser favicon, belongs to Duolingo.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend (`frontend/`)** | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Motion (`motion/react`), TanStack Query v5, Zustand, `canvas-confetti`, Lucide React |
| **Backend (`backend/`)** | Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic v2, Alembic, SQLite (WAL mode + foreign keys), Deepgram REST API (`httpx`) |
| **Testing** | pytest, FastAPI TestClient, isolated Alembic upgrades, Ruff, mypy, Vitest, TypeScript, ESLint, Prettier, Next.js production build |

---

## 3. Repository Structure

```text
.
├── backend/
│   ├── alembic/                 # Database schema migrations
│   ├── app/
│   │   ├── routers/             # Thin HTTP route handlers
│   │   ├── core/                # Config & SQLite WAL database setup
│   │   ├── models/              # SQLAlchemy ORM models (17 tables)
│   │   ├── schemas/             # Pydantic v2 request/response schemas
│   │   ├── services/            # Business logic (lesson, exercise checkers, gamification, path, leaderboard, achievements)
│   │   ├── repositories/        # SQLAlchemy queries and persistence
│   │   ├── main.py              # FastAPI app, CORS, exception handlers, lifespan
│   │   └── seed.py              # Idempotent Spanish curriculum and demo learner seeder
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
| `users` | Default learner + seeded Silver League cohort and persisted lesson preferences | `CHECK(hearts BETWEEN 0 AND 5)`, `CHECK(daily_xp_goal IN (10,20,30,50))`, partial unique index for the default learner |
| `user_lesson_progress` | Per-lesson lock/available/completed state | `UNIQUE(user_id, lesson_id)` |
| `lesson_sessions`, `exercise_attempts` | Refresh-safe active runs & attempt audit log | `UNIQUE(session_id, idempotency_key)` prevents double heart loss |
| `daily_activity`, `xp_transactions` | Daily goal rollups & immutable XP ledger | `UNIQUE(user_id, activity_date)`, `UNIQUE(session_id, source)` prevents double XP |
| `achievements`, `user_achievements` | Badge catalog & unlock progress | `UNIQUE(user_id, achievement_id)` |
| `speech_daily_usage`, `learner_speech_daily_usage` | Global and per-learner daily Deepgram budgets | Unique UTC date globally and unique learner/date locally, with non-negative counts |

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
- **Weekly leagues.** Rankings use persisted daily XP for the Sunday-to-Sunday UTC date window. The board displays up to 25 learners per page and shows your rank throughout. Opening the board during a new week advances the previous week's active top three and moves the bottom two down in leagues with at least six learners. New cohorts and skipped weeks initialize without promotion. The seed supplies historical activity for example learners.
- **Badges.** Profile shows four persistent achievements covering 100 XP, a seven-day streak, Unit 1 completion and a perfect lesson. Progress bars show how close each badge is to unlocking. Newly earned badges appear on the completion screen.
- **Preferences and appearance.** Sound effects, animations, motivational messages, listening exercises, and daily XP goals are saved to the learner record and returned by `/api/me`. Sound and animation preferences are applied in their corresponding lesson flows; disabling listening prevents starting listening rounds. Light, Dark, and System theme selection remains browser-local and is applied before first paint.
- **Audio.** Exercise prompts with audio offer 1× and 0.65× playback. The browser prefers an es-ES voice, then another Spanish voice, and can use its default voice selection if the voice list is empty. Playback failure displays a message and leaves the prompt visible. Speaking exercises use the existing Deepgram integration.
- **Timed practice.** The 60-second XP Blitz orders sampled exercises from recognition to production and uses the server's stored deadline. Confirming End Session closes the attempt on the server. A retry starts a new attempt.
- **Legendary.** Complete every lesson in a skill, then open its first node to start a challenge with text and audio hints disabled. It draws up to eight exercises from the skill's typed answers, word banks and matching pairs. One mistake ends the attempt and preserves hearts. A perfect run awards 40 XP once and marks the node with a trophy. Existing course capstones still use their standard lesson progression.

Run `alembic upgrade head` before starting the API. Revision `e2d8a41d740c` adds per-learner daily speech usage and preserves the global budget and preferences from `81f63d90b27c`. Run `python -m app.seed` after upgrading when automatic seeding is disabled. Seeding appends chapters 4 through 35 and preserves the original lesson IDs. Learners who already finished lesson 12 can immediately continue to lesson 13.

## 7. API Overview

Use the returned `session_id` as `{attempt_id}`. Errors follow `{"error":{"code":"LESSON_LOCKED","message":"..."}}`. The browser validates input with Zod, sends requests through `src/lib/api-client.ts`, and checks successful responses against feature schemas. FastAPI validates requests, services apply rules, and repositories handle SQLAlchemy queries.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/health` | DB health & seeded course count |
| `GET` | `/api/me` | Learner summary + lazy heart regeneration |
| `PATCH` | `/api/me/settings` | Update daily XP goal, timezone, and sound/animation/motivational/listening preferences |
| `GET` | `/api/course/path` | Units, skills, lessons, lock/unlock status, progress % |
| `POST` | `/api/lessons/{lesson_id}/attempts` | Start standard lesson (`403` locked, `409` out of hearts) |
| `POST` | `/api/practice/attempts?timed=false\|true` | Start 5-exercise Heart Refill or 60s Timed XP Blitz |
| `POST` | `/api/listening/attempts` | Start a five-question Spanish listening round |
| `GET` | `/api/attempts/{attempt_id}` | Resume in-progress lesson after refresh |
| `POST` | `/api/attempts/{attempt_id}/answers` | Validate answer & update hearts idempotently |
| `POST` | `/api/attempts/{attempt_id}/speech/transcribe` | Upload mic audio (max 2 MB / 10s / 15 calls per attempt plus learner and global daily limits) for backend Deepgram STT transcription |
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
uvicorn app.main:app --reload --port 8000 --no-proxy-headers
```
Run Alembic before starting the API on a new database. Existing versioned databases upgrade with `alembic upgrade head`. For older databases created directly by SQLAlchemy, back up the SQLite file and compare its schema to the migration history before stamping anything; only stamp a revision when every table, column, index, and constraint matches that exact revision. Then upgrade to `head`.

Run the isolated migration tests and backend suite:
```bash
cd backend
python -m pip check
python -m pytest -v tests/test_migrations.py
python -m pytest -v --ignore=tests/test_migrations.py
```

The development requirements pin AnyIO 4.14.2 for FastAPI 0.115.6 and its allowed Starlette range. Starlette 0.41.3's TestClient imports a compatibility alias deprecated in AnyIO 4.15. The application does not filter that warning.

### Frontend
```bash
cd frontend
npm ci
copy .env.example .env.local   # or cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000/learn`. A chapter uses the existing `units` row. The API returns its level and chapter numbers from the 1-based course order in groups of seven. Global lesson order and existing guidebook links stay stable.

Level 1 has a **Start** tile that resumes an unfinished first chapter or opens its first lesson. Levels 2–5 have **Jump here?** tiles that open their first lesson immediately. Skipped lessons keep their existing progress, and completing the opening lesson unlocks the next lesson through the usual rules.

### Default learner

A freshly seeded learner starts with Chapter 1 completed and the first lesson of Chapter 2 available.

The app automatically uses the seeded learner, Alex Rivera. Open `/learn` to start lessons, change settings, and view progress without creating an account. Everyone connecting to the same API shares Alex's saved progress, hearts, and preferences. The simulated clock is available only outside production.

The single API worker limits learner actions to 120 per socket peer and 300 globally per minute. Excess requests return HTTP 429 with `RATE_LIMITED`. Launch with `--no-proxy-headers` so forwarded headers cannot change the peer key. On a hosting proxy, the peer limit may be shared by multiple visitors. Rate-limit counters reset when the API restarts.

The paid speech integration is backend-only. It reserves all three quotas in one SQLite transaction before contacting Deepgram. The defaults are 15 calls per attempt, 20 per learner per UTC day (`SPEECH_LEARNER_DAILY_LIMIT`), and 100 globally per UTC day (`SPEECH_DAILY_TRANSCRIPTION_LIMIT`). Exhaustion returns HTTP 429 with `SPEECH_RATE_LIMIT`. Provider failures consume reservations. The global request cap and the 10-second upload ceiling bound submitted audio to 1,000 seconds per UTC day at the defaults. Billing still depends on provider pricing and rounding. Keep `DEEPGRAM_API_KEY` in the backend environment.

Verify frontend production build & lint:
```bash
cd frontend
# Set NEXT_PUBLIC_API_BASE_URL to an explicit HTTPS URL for the production build.
npm run typecheck && npm test && npm run format:check && npm run lint && npm run build
```

---

## 9. Deployment Instructions (Vercel + Railway)

1. **Backend (Railway):**
   - Root directory: `backend`
   - Attach a **Persistent Volume** mounted at `/data` (required so SQLite survives redeploys; avoid ephemeral free tiers such as Render Free without disk).
   - Set `ENVIRONMENT=production`, `DATABASE_URL=sqlite:////data/duolingo.db`, `CORS_ORIGINS=https://<your-vercel-domain>`, and `AUTO_SEED=true`.
   - Start command (from `backend/Dockerfile`): `alembic upgrade head && exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1 --no-proxy-headers`.
   - Use one replica. The API idempotently initializes or extends the seeded course at startup when `AUTO_SEED=true`. Keep the database, WAL and shared memory files together on the mounted volume. Use SQLite backup before schema changes.
   - Configure the health check at `/health`. Verify the course count, CORS allowlist, default-learner lesson start, and database persistence across a restart and redeploy.
2. **Frontend (Vercel):**
   - Root directory: `frontend`
   - Set `NEXT_PUBLIC_API_BASE_URL=https://<your-railway-domain>`. Production builds reject a missing, insecure, or loopback API URL instead of silently targeting the visitor's machine.

---

## 10. Assumptions & Limitations

Hosted deployment remains unverified.

Local Chromium checks on 13 December 2026 covered the learning path, Guidebook, Start, Jump, and lesson completion at 1440×900 and 390×844 in both light and dark mode. The checks used a temporary SQLite database and verified that skipping a final speaking prompt completes the lesson and that retrying completion awards XP once. The browser run used fallback fonts, and a separate production build fetched the configured fonts. Live microphone transcription was outside this run.

- **Seeded standings.** The leaderboard shows Alex Rivera alongside seeded rivals.
- **Mocked / Placeholder Features:** Streak Freeze, Super Duolingo purchases, Friends Quests, and non-Spanish courses are intentionally presented as `"Coming Soon"` / mocked placeholders. Speaking exercises require `DEEPGRAM_API_KEY` configured in `backend/.env` (kept strictly server-side; learners without mic access can use `"Can't speak now"` to skip cleanly).
- **Speech and celebrations.** The backend accepts 256 bytes through 2 MiB of audio and checks the format and actual media duration (up to 10 seconds). Multipart bodies are capped at 2 MiB plus 64 KiB. Deepgram calls have a 12-second timeout. Confetti respects reduced motion, scales down on mobile, and uses session storage to avoid replaying a celebration on refresh.
- **Audio:** Sound effects are synthesized cleanly via Web Audio API, and Spanish pronunciation uses the browser's `window.speechSynthesis` (`es-ES`) where available with silent fallback.
