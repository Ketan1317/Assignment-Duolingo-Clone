# 24-Hour Implementation Roadmap

**Target Effort:** ~24 Hours (Single Fullstack Engineer + AI-assisted velocity)  
**Priority Order:** Visual Parity → Learning Path → Lesson Player → All 5 Exercises → Persistent Gamification → DB & Backend Correctness → Profile/Leaderboard → Testing & Deployment  

---

## Phase 1: Foundation, Database & Design System (Hours 0–4)

- [ ] **Hour 0–1:** Initialize monorepo (`frontend/` Next.js + Tailwind + TS, `backend/` FastAPI + SQLAlchemy + Alembic + pytest). Configure CORS & SQLite WAL pragmas.
- [ ] **Hour 1–2.5:** Implement 12 SQLAlchemy models + initial Alembic migration (`courses`, `units`, `skills`, `lessons`, `exercises`, `exercise_options`, `users`, `user_lesson_progress`, `lesson_sessions`, `exercise_attempts`, `daily_activity`, `xp_transactions`, `achievements`, `user_achievements`).
- [ ] **Hour 2.5–3.5:** Author `backend/app/seed.py` with idempotent original Spanish course (3 units, 6 skills, 12 lessons, 60 exercises across all 5 types), Alex Rivera (340 XP, 5-day streak, 45/50 daily XP, 4/5 hearts), 9 Silver League rivals, and 6 achievements.
- [ ] **Hour 3.5–4:** Configure `frontend/src/app/globals.css` and Tailwind v4/v3 theme tokens using `research/design-tokens/theme.css` (Feather Green `#58CC02`, Macaw `#1CB0F6`, Cardinal `#FF4B4B`, Bee `#FFC800`, 3D tactile button classes, Nunito + Fredoka fonts).

## Phase 2: Backend API & Authoritative Lesson Engine (Hours 4–9)

- [ ] **Hour 4–5.5:** Build `validator_service.py` covering all 5 exercise types (including duplicate word-bank IDs, match-pair verification, and normalized accent/punctuation/typo tolerance for `type_answer`). Write `pytest` unit tests (`test_validators.py`).
- [ ] **Hour 5.5–7.5:** Build `lesson_service.py` + `gamification_service.py` (session start lock/heart guards, idempotent `answer` endpoint with atomic heart deduction, atomic `complete` endpoint with XP ledger, streak day diff logic, lazy heart regeneration, unlock next `global_order`).
- [ ] **Hour 7.5–9:** Build `path_service.py`, `leaderboard_service.py`, `achievement_service.py`, `/api/me`, `/api/profile`, `/api/hearts/refill`, `/api/dev/simulate-day`, and `/health`. Verify full API lifecycle with `pytest`.

## Phase 3: AppShell & Learning Path UI (Hours 9–13.5)

- [ ] **Hour 9–11:** Build responsive 3-column `AppShell` (Left Sidebar with custom Duolingo-inspired SVG icons, Mobile Bottom Nav, Right Stats Rail with TopStatsBar, Silver League card, Daily Goal card, Super placeholder).
- [ ] **Hour 11–13.5:** Build `UnitBanner`, dynamic sinusoidal `ZigzagPath`, 3D `LessonNode` (Completed / Available / Locked + concentric SVG progress rings + bouncing `"START"` bubble + `NodePopover`), and `/learn` data integration with TanStack Query.

## Phase 4: Lesson Player & All 5 Exercise Types (Hours 13.5–19)

- [ ] **Hour 13.5–15:** Build `LessonShell` (`LessonHeader`, animated `ProgressBar`, `HeartsDisplay`, `FeedbackBanner`, quit confirmation modal, `sessionStorage` refresh recovery, Web Audio API / optional TTS sound effects).
- [ ] **Hour 15–17.5:** Build the 5 reusable exercise renderers:
  1. `MultipleChoiceExercise` (cards + `1-4` keyboard shortcuts)
  2. `WordBankExercise` (tap-to-move tiles, unique token IDs, smooth layout animation)
  3. `FillInBlankExercise` (inline dashed blank slot + option chips)
  4. `MatchPairsExercise` (2-column pairs, green flash & fade on match, red shake on mismatch)
  5. `TypeAnswerExercise` (styled textarea, Enter to check, accent-helper character pills `á é í ó ú ñ`)
- [ ] **Hour 17.5–19:** Build `LessonCompleteModal` (XP + Perfect Bonus + Streak + Daily Goal celebration), `OutOfHeartsModal`, and `/lesson/practice` refill flow.

## Phase 5: Leaderboard, Profile, Shop & Settings (Hours 19–21.5)

- [ ] **Hour 19–20:** Build `/leaderboard` (Silver League podium, promotion/demotion zone dividers, highlighted user row) and `/quests` (Daily Goal + quest cards).
- [ ] **Hour 20–21:** Build `/profile` (Avatar header, Streak/XP/League stats grid, 7-day XP chart, Achievements progress cards).
- [ ] **Hour 21–21.5:** Build `/shop` (Mocked gem heart refill + Super Duolingo "Coming Soon") and `/settings` (Daily XP goal selector, sound toggle, simulated day control for streak testing, profile/privacy placeholders).

## Phase 6: Testing, Polish, Docs & Deployment (Hours 21.5–24)

- [ ] **Hour 21.5–22.5:** Run full `pytest` suite + Playwright E2E smoke test (complete Lesson 3, verify XP/streak/unlock persistence across page reload, test Out-of-Hearts + Practice refill).
- [ ] **Hour 22.5–23.5:** Deploy FastAPI + SQLite to **Railway** (mounted `/data` volume) and Next.js to **Vercel**. Verify CORS, `/health`, and persistence across backend restart.
- [ ] **Hour 23.5–24:** Finalize root `README.md` (architecture, ER diagram, API docs, local setup, assumptions) and verify public GitHub repo + live URL.
