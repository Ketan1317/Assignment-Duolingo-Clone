# Duolingo Clone — Implementation Plan

## Progress on 12 December 2026

Work continued on the existing frontend refactor branch. The original setup instructions predate this implementation. The branch already contains the backend refactor from develop, which is ahead of main.

### Current verification

| Scope | Verified locally | Remaining |
| --- | --- | --- |
| Path and lesson | Compared Chrome with saved official path and feedback references. Fixed tablet stats layout, mobile scroll, node previews, cards and feedback motion. Completed all five exercises using Enter and a mid-lesson reload at 1440, 768 and 375 px. | Physical touch devices, other browsers and exact visual parity remain unverified. |
| Gamification | Three perfect lessons took the test learner from 340 to 400 XP and streak 5 to 6. Wrong feedback and retry order survived navigation. Timed resume showed 58 seconds on all three sizes. API tests cover deadline rejection, forged flags, retries, hearts, progression and streaks. | Browser coverage of every failure modal and assistive technology remains open. |
| Secondary screens | Loaded practice, rankings, quests, profile, shop and settings at each width without horizontal overflow. | Full interaction coverage of secondary screens remains open. |
| Architecture and security | Shared HTTP client, service-backed health route, validated stored answer and attempt JSON, bounded lists, SQL parameter hiding, production CORS and dev clock checks. | Shared learner remains publicly mutable. No independent penetration test or load test. |
| Checks | 29 pytest and 12 Vitest tests, Ruff lint and format, mypy, OpenAPI, pip check, TypeScript, ESLint, Prettier and Next production build passed. Live isolated backend call verified Deepgram transcription handling (`422 SPEECH_UNINTELLIGIBLE` on silent WAV) and speaking skip (`200`). | Starlette emits an AnyIO deprecation warning. |
| Integrations | Added `canvas-confetti` celebration utility (`6` presets, `prefers-reduced-motion`, mobile scaling, refresh/re-render dedupe) and backend-only Deepgram STT speaking exercises (`DEEPGRAM_API_KEY` in `backend/.env`, 10s/2MB/15-call guardrails, `SpeakingChecker`, Retry & skip fallback). Browser verified `/learn`, `/settings` Active STT badge, and Lesson 3 exercises 1–2 before host `webview_browser` runner timed out/reported Hub window closed. | Complete automated browser visual sweep of speaking card and Lesson Complete confetti overlay blocked by `webview_browser` Hub/runtime availability. |
| Deployment | SQLite survived a production-mode API restart with 400 XP and 105 daily XP. Alembic head `da4ea9175bc1` (including speaking + speech quota and league week migrations). Container configured for a single worker and /data. | Docker Engine unavailable. Build image, mount volume and verify hosted persistence and CORS after authorization. No release, push or merge. Set `DEEPGRAM_API_KEY` in Railway backend env only (never frontend). |

The milestone lists below are the original roadmap. The table above records the actual verification state.

### Public landing page

The root route (`/`) presents an original overview of the lesson loop, learning path, learner progress, responsive experience, and timed practice. Its sticky header reveals a learning CTA after the hero actions leave view; the course carousel links Spanish to `/learn` and labels unsupported courses “Coming soon.” Original landing illustrations use subtle CSS movement that is disabled for reduced-motion preferences. The page identifies itself as an independent assignment, without Duolingo logos, mascots, or marketing copy. Lint, typecheck, Prettier, production build, and desktop/mobile browser checks passed for the latest landing-page changes.

### Bonus feature verification

The Sounds page includes a standalone Spanish listening challenge. It reuses the lesson attempt lifecycle and multiple-choice checker, draws five original listening prompts, and awards 10 XP after all prompts are solved. The curriculum and normal practice exercise pools stay independent of the listening prompts.

The bonus polish milestone reuses the shipped attempt lifecycle, weekly XP aggregation, badge rules and theme store. It adds mobile safe-area spacing and menu dismissal, pronunciation failure feedback, ranking page controls, accessible badge meters, consistent theme initialization, a foreground timer refresh and distinct XP Blitz completion, and a dedicated Legendary completion title. Legendary prompts omit both text and audio hints.

On `feature/bonus-polish`, the production build passed the headless Chrome checks below against an isolated seeded SQLite database. Chrome also verified that Escape dismisses the mobile menu and a speech playback error displays a fallback message. The automated suites passed 29 backend and 14 frontend tests. Ruff lint and format, mypy, OpenAPI generation, ESLint, Prettier, TypeScript and the Next.js production build passed.

Official references informed the bottom-tab learning path, weekly promotion zones, badge progression and gold Legendary state. The assignment uses UTC for weekly league boundaries and a 60-second XP Blitz with mixed exercise types. [Learning path](https://blog.duolingo.com/new-duolingo-home-screen-design/), [Leagues](https://blog.duolingo.com/duolingo-leagues-leaderboards/), [Achievements](https://blog.duolingo.com/achievement-badges/), [Practice and Legendary](https://blog.duolingo.com/ways-to-practice-in-duolingo/).

| Feature | Verified |
| --- | --- |
| Responsive layout | Chrome at 320, 375, 768 and 1440 CSS pixels checked horizontal overflow on Learn, Lesson, Leaderboard, and Profile routes. |
| Exercise audio | Chrome recorded both synthesized playback rates. The speaking workflow continues to use the existing Deepgram integration. |
| Weekly leagues | API tests cover pagination, week reset, user rank and repeat-safe promotion. Chrome displayed current learner rank. |
| Achievements | Backend lifecycle tests cover persisted progress and idempotent rewards. Chrome displayed in-progress badges. |
| Themes | Chrome verified dark system preference and explicit light mode persistence across reload. |
| Timed practice | API tests cover expiry, reward rules and abandonment. Chrome verified countdown continuity after reload. |
| Legendary | API tests cover incomplete skill rejection, hidden hints, one-time 40 XP and repeat completion. Chrome opened the challenge at all four widths. |

The responsive checks used desktop Chrome with emulated viewports. Browser speech assertions intercepted synthesis calls, so installed voice quality and physical-device audio are outside this verification.

## Project Goal

Build a functional, original Duolingo-style web application using:

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS
- **Backend:** FastAPI
- **Database:** SQLite with SQLAlchemy
- **Validation:** Pydantic on the backend and Zod on the frontend

The target implementation window is approximately **24 hours**. Prioritize the core learner journey: open the learning path, start a lesson, answer varied exercises, lose hearts on mistakes, finish the lesson, earn XP, and see streak, hearts, XP, and skill progress persist.

Real authentication, speech recognition, purchases, friends, and multiple languages are mocked or shown as "Coming Soon". Assume a single default logged-in learner. Use seeded data (one language, a few units and skills, a sample learner with partial progress, seeded leaderboard users) so the application is demonstrable immediately.

The UI must closely match Duolingo's look and feel: chunky 3D buttons, the zigzag path, the feedback bar, the top stats bar, celebratory modals. Use original artwork only; do not copy existing clone repositories or Duolingo assets.

Detailed engineering rules live in `CLAUDE.md`. This plan defines the order of work; `CLAUDE.md` defines how each piece is built.

---

## Architecture Rules

### Backend: three layers for every API feature

Every backend API must follow this flow:

1. **Validation layer** — Pydantic request and response schemas validate incoming and outgoing data.
2. **Service layer** — business rules, calculations, and orchestration (unlocks, hearts, XP, streaks, answer checking).
3. **Repository layer** — SQLAlchemy database reads and writes.

Rules:

- Routers handle HTTP concerns and delegate to services.
- Routers must not contain business logic or direct database queries.
- Services must not contain HTTP request/response handling.
- Repositories must not contain business rules.
- Use dependency injection for database sessions, services, the current learner, and the `Clock`.
- Keep database sessions request-scoped; avoid custom global singletons.
- The server is authoritative: answer correctness, hearts, XP, and streak are computed on the backend. Lesson payloads never include correct answers.

### Frontend: three layers for every API call

Every frontend API interaction must follow this flow:

1. **Input validation** — validate request parameters and payloads with Zod.
2. **API call** — use the centralized API client; components and hooks must not call `fetch` directly.
3. **Output validation and error normalization** — validate successful responses with Zod and convert failures into consistent application errors.

Rules:

- Keep API contracts and schemas reusable.
- Keep UI components focused on presentation and interaction.
- Put data fetching and mutation orchestration in reusable hooks.
- Handle loading, empty, success, and error states.
- Model the lesson player as a reducer-based state machine, separate from presentation.

### General engineering rules

- Prefer small, cohesive modules and reusable patterns.
- Use design patterns only when they solve a real problem (the exercise-checker strategy and the `Clock` abstraction are the justified ones here).
- Use clear names, type hints, and consistent formatting.
- Keep comments concise and explain intent rather than restating code.
- Add tests for business rules and important user journeys.
- Do not commit secrets, local databases, generated files, or environment-specific configuration.
- Preserve existing user changes; inspect `git status` before modifying or cleaning files.
- Write code the owner can explain line by line in the evaluation interview.

---

## Git Workflow

Work on one standalone feature branch at a time. Each feature branch must be created from the latest `main`, completed, reviewed, and merged before starting the next feature.

### Branch naming

Use these prefixes:

- `feature/` — new functionality
- `fix/` — bug fixes
- `refactor/` — structural improvements without intended behavior changes
- `docs/` — documentation
- `test/` — tests
- `chore/` — tooling and maintenance

### Required lifecycle for each feature

1. Switch to `main` and update it from the remote.
2. Confirm the working tree is clean; do not discard uncommitted work.
3. Create the feature branch from the updated `main`.
4. Implement only the scope of that feature.
5. Group related implementation pointers into meaningful commits (usually 2–3 commits per branch).
6. Run relevant tests, linting, formatting, and type checks.
7. Review the diff and confirm no unrelated changes are included.
8. Push the branch and open a pull request.
9. Review the pull request and resolve issues.
10. Merge only after checks pass and the user has authorized the merge.
11. Switch back to `main`, pull the merged changes, and only then create the next feature branch.

Do not start a new feature branch from an unmerged feature branch. Do not work directly on `main`. Do not force-push, rewrite shared history, or perform destructive Git operations without explicit authorization.

### Commit messages

Use Conventional Commits-style messages, for example:

- `chore: initialize frontend and backend projects`
- `feat: implement learning path API`
- `fix: prevent double XP on repeated lesson completion`
- `test: add streak service tests`
- `docs: document project setup`

Keep each commit focused and make its message describe the resulting change.

---

## Feature 1 — Backend and Frontend Foundation

**Branch:** `feature/backend-foundation`

### Implementation pointers

- **B1 — Project setup:** Create the Next.js frontend and FastAPI backend, install dependencies, configure Tailwind CSS, set up CORS, load the Nunito font.
- **B2 — Database setup:** Configure SQLite (single centralized path), SQLAlchemy engine/session management with foreign keys enforced, declarative base, and database initialization.
- **B3 — Shared architecture:** Establish backend validation/service/repository conventions, the consistent error shape, the injectable `Clock`, and frontend Zod/API-client/typed-error conventions.
- **B4 — Core entities:** Define the full schema (`users`, `courses`, `units`, `skills`, `lessons`, `exercises`, `user_skill_progress`, `lesson_attempts`, `daily_xp`, `achievements`, `user_achievements`) with relationships, indexes, and constraints, plus base Pydantic schemas.
- **B5 — Design tokens and primitives:** Define Tailwind tokens (palette, radii, shadows) and the first shared primitives (chunky `Button`, `ProgressBar`).
- **B6 — Environment and default learner:** Add environment configuration, `.env.example`, and a dependency that resolves the default logged-in learner.

### Suggested commits

1. `chore: initialize frontend and backend projects` — B1 and environment setup (part of B6).
2. `feat: establish database and core domain models` — B2 and B4.
3. `feat: add reusable application architecture and design tokens` — B3, B5, and learner dependency.

### Acceptance criteria

- Frontend and backend both start successfully.
- Backend creates the SQLite database with all tables, foreign keys enforced.
- Core models and schemas exist with sensible constraints and indexes.
- Frontend can communicate with the backend through the centralized API client, with a typed error on failure.
- Both three-layer API structures are established.
- Design tokens exist in one place and `Button` renders the pressed-down 3D effect.

---

## Feature 2 — Seed Content and Learning Path

**Branch:** `feature/learning-path`

### Implementation pointers

- **C1 — Seed script:** Idempotent, deterministic seed: one language course, 2–3 units, several skills per unit, 3–5 lessons per skill, 8–10 exercises per lesson covering all five types.
- **C2 — Seed learner and leaderboard users:** A sample learner with partial progress, plus seeded users with weekly XP.
- **C3 — Exercise payload schemas:** Pydantic discriminated union for the five exercise payload shapes; seed data is validated through it.
- **C4 — Path repository and service:** Compute per-skill state (locked, available, completed) and progress from `user_skill_progress`.
- **C5 — Path API:** `GET /api/course/path` and `GET /api/me` through the standard backend layers.
- **C6 — Top bar:** Streak, XP, hearts, and mocked gems, loaded from `/api/me`.
- **C7 — Path UI:** Unit headers, zigzag skill nodes, progress rings/crowns, locked/available/completed visuals, start-lesson popover.

### Suggested commits

1. `feat: add seed content and exercise payload schemas` — C1, C2, and C3.
2. `feat: implement learning path and learner APIs` — C4 and C5.
3. `feat: build learning path page and top bar` — C6 and C7.

### Acceptance criteria

- Path data comes from the database, not hardcoded UI arrays.
- Re-running the seed does not duplicate data.
- Locked, available, and completed states render correctly for the seeded learner.
- The first uncompleted skill is available; later skills are locked.
- Loading, error, and empty states are handled.
- Frontend request and response validation use the shared API layers.

---

## Feature 3 — Early Deployment

**Branch:** `chore/early-deployment`

### Implementation pointers

- **D1 — Backend hosting:** Deploy FastAPI (Render/Railway or similar) with environment variables, startup seeding, and a documented approach to SQLite persistence.
- **D2 — Frontend hosting:** Deploy Next.js (Vercel/Netlify) with the API base URL configured through environment variables.
- **D3 — Smoke verification:** Confirm CORS, the path page, and `/api/me` work on the hosted URLs.

### Suggested commits

1. `chore: add backend deployment configuration` — D1.
2. `chore: add frontend deployment configuration and env handling` — D2 and D3.

### Acceptance criteria

- A hosted frontend loads the seeded path from the hosted backend.
- Environment-specific values are not committed.
- Deployment notes are recorded for the final README.
- Any hosting limitation (for example, SQLite file persistence) is identified now, not at submission time.

---

## Feature 4 — Lesson Engine (Backend)

**Branch:** `feature/lesson-engine`

### Implementation pointers

- **L1 — Attempt repository:** Persistence for lesson attempts and (optionally) per-answer records.
- **L2 — Start attempt:** Create an attempt for an unlocked lesson and return exercises without answers; reject locked lessons.
- **L3 — Exercise checkers:** One checker per type (multiple choice, translate word bank, match pairs, fill in the blank, type the answer) behind a small registry, with one shared normalization function.
- **L4 — Check answer:** Submit one answer; return correctness and the correct solution; deduct a heart on a wrong answer; mark the attempt `failed` at 0 hearts.
- **L5 — Complete attempt:** Award XP (base plus perfect-lesson bonus), update `user_skill_progress`, unlock the next skill when a skill completes; idempotent per attempt.
- **L6 — Lesson API and errors:** Routers for start, answer, and complete, with `OUT_OF_HEARTS`, `LESSON_LOCKED`, and `ATTEMPT_NOT_ACTIVE` mapped to the standard error shape.

### Suggested commits

1. `feat: implement lesson attempts and exercise checkers` — L1, L2, and L3.
2. `feat: implement answer checking and hearts deduction` — L4 and L6 (answer routes).
3. `feat: implement lesson completion with XP and skill progress` — L5 and L6 (completion route).

### Acceptance criteria

- Lesson payloads never contain correct answers.
- Each exercise type is checked correctly, including normalization edge cases.
- A wrong answer costs one heart; reaching zero ends the attempt as failed with no XP.
- Completing an attempt twice never awards XP twice.
- Completing the last lesson of a skill completes the skill and unlocks the next.
- Locked lessons return a proper forbidden response.

---

## Feature 5 — Lesson Player (Frontend)

**Branch:** `feature/lesson-player`

### Implementation pointers

- **E1 — Lesson state machine:** Reducer covering idle, answering, checking, feedback (correct/incorrect), out of hearts, and finished states.
- **E2 — Player shell:** Lesson route, exit button, progress bar, heart counter, Check/Continue button behavior including Enter key.
- **E3 — Multiple choice and fill in the blank:** Selectable option cards with selected/correct/incorrect states.
- **E4 — Translate (word bank) and type-the-answer:** Tap-to-place word chips with a bank and answer line; text input with accent-safe handling.
- **E5 — Match pairs:** Two-column tap matching with correct/incorrect pair feedback.
- **E6 — Feedback bar:** Sliding bar with correct/incorrect colors, message, and the correct solution on mistakes.
- **E7 — Lesson API hooks:** Start, answer, and complete hooks wired through the shared client with Zod validation.
- **E8 — Completion and failure modals:** Lesson-complete screen (XP earned, stats) and out-of-hearts modal; path data refreshes afterward.

### Suggested commits

1. `feat: add lesson state machine and player shell` — E1, E2, and E7.
2. `feat: implement exercise components and feedback bar` — E3, E4, E5, and E6.
3. `feat: add lesson completion and out-of-hearts flows` — E8.

### Acceptance criteria

- A full lesson can be played end to end against the real backend.
- All five exercise types work with keyboard and pointer input.
- The feedback bar and progress bar update on every answer.
- Hearts decrease on wrong answers and the out-of-hearts modal appears at zero.
- Finishing a lesson shows earned XP and the path reflects the new progress.
- No component makes a raw HTTP request.

---

## Feature 6 — Gamification

**Branch:** `feature/gamification`

### Implementation pointers

- **G1 — Daily XP tracking:** Upsert `daily_xp` on lesson completion and expose today's XP.
- **G2 — Streak service:** Same-day, next-day, and gap transitions driven by the `Clock`.
- **G3 — Heart regeneration:** Lazy, timestamp-based regeneration applied on read; no background jobs.
- **G4 — Refill:** Mocked refill/practice that spends gems, with `INSUFFICIENT_GEMS` handling.
- **G5 — Daily goal:** Goal options stored per learner and a goal progress indicator.
- **G6 — Dev clock:** Dev-only endpoint to shift the simulated date so streaks are testable, disabled in production configuration.
- **G7 — Gamification UI:** Live streak, hearts (with regeneration countdown), daily goal progress, refill action, toasts.

### Suggested commits

1. `feat: implement streak and daily xp tracking` — G1, G2, and G5.
2. `feat: implement heart regeneration and refill` — G3 and G4.
3. `feat: add dev clock and gamification UI` — G6 and G7.

### Acceptance criteria

- Completing a lesson updates XP, daily XP, and streak correctly in one transaction.
- A streak increments on consecutive days and resets after a gap, verified through the dev clock.
- Hearts regenerate over time without a scheduler.
- Refill works, spends gems, and rejects insufficient gems cleanly.
- Daily goal progress renders and persists.
- All values persist across a page refresh and server restart.

---

## Feature 7 — Profile, Leaderboard, and Settings

**Branch:** `feature/profile-leaderboard`

### Implementation pointers

- **S1 — Profile API and page:** Streak, total XP, completed skills, and achievements.
- **S2 — Achievements:** A small set of seeded achievements awarded by service rules (for example first lesson, 3-day streak, perfect lesson), unique per learner.
- **S3 — Leaderboard API:** Weekly XP ranking from `daily_xp` across seeded users and the learner, with bounded pagination.
- **S4 — Leaderboard UI:** Ranked list highlighting the learner and promotion-zone styling.
- **S5 — Settings and placeholders:** Daily goal setting plus "Coming Soon" screens for friends, shop/Super, and speaking exercises.

### Suggested commits

1. `feat: implement profile and achievements` — S1 and S2.
2. `feat: implement weekly leaderboard` — S3 and S4.
3. `feat: add settings and coming-soon placeholders` — S5.

### Acceptance criteria

- The profile shows accurate persisted stats and unlocked achievements.
- Achievements are awarded once and only once.
- The leaderboard reflects the learner's real weekly XP alongside seeded users.
- Settings changes (daily goal) persist.
- Placeholder pages are reachable and clearly marked.

---

## Feature 8 — UI Polish and Celebratory States

**Branch:** `feature/ui-polish`

### Implementation pointers

- **U1 — Visual audit:** Compare each screen against Duolingo and correct spacing, colors, borders, typography, and button depth.
- **U2 — Animations:** Feedback bar slide, button press, progress fill, node pop, heart loss, confetti or celebration on lesson complete; respect reduced motion.
- **U3 — Mascot-style flourishes:** Original SVG mascot used in lesson-complete, out-of-hearts, and empty states.
- **U4 — Toasts and modals:** Consistent toast and modal components used across features.
- **U5 — Responsive layout:** Desktop sidebar navigation with a mobile bottom tab bar.
- **U6 — Bonus, only if time remains:** Dark mode and text-to-speech audio on exercises.

### Suggested commits

1. `feat: refine visual design to match Duolingo` — U1 and U4.
2. `feat: add animations and mascot flourishes` — U2 and U3.
3. `feat: add responsive layout and optional dark mode` — U5 and U6.

### Acceptance criteria

- Core screens are visually consistent and recognizably Duolingo-like.
- Animations are smooth and do not block interaction.
- The app is usable at mobile, tablet, and desktop widths.
- All visuals use original assets.

---

## Feature 9 — Documentation, Tests, and Submission Readiness

**Branch:** `docs/readme-and-setup`

### Implementation pointers

- **R1 — README:** Project purpose, stack, prerequisites, setup, environment variables, run commands, live demo and repository links.
- **R2 — Architecture and schema docs:** Architecture overview, database schema (diagram or table list), and API overview with example payloads.
- **R3 — Assumptions documented:** Hearts maximum and regeneration interval, XP values, skill completion rule, failure behavior, how simulated time works, and what is mocked.
- **R4 — Tests:** Complete tests for hearts, streaks, XP idempotency, unlock progression, exercise checkers, and key API flows.
- **R5 — Quality checks:** Run formatting, linting, type checks, tests, and builds; fix meaningful issues.
- **R6 — Cleanup:** Remove dead code, debug statements, unused imports, and accidental files.
- **R7 — CI:** Add a basic automated check workflow if time permits.

### Suggested commits

1. `docs: document architecture, schema, and setup` — R1, R2, and R3.
2. `test: add integration tests and quality checks` — R4 and R5.
3. `chore: prepare repository for submission` — R6 and R7.

### Acceptance criteria

- A new developer can follow the README to run the project.
- Schema and API sections are accurate to the code.
- Important hearts, streak, XP, and unlock rules have tests.
- Formatting, linting, type checks, and tests pass.
- No secrets or unrelated files are committed.
- The hosted demo works and the repository is public.

---


If time becomes tight, prioritize the core loop (path → lesson → hearts/XP/streak persisting). Treat achievements, leaderboard polish, responsive layout, dark mode, audio, and CI as lower priority. Never skip the early deployment or the README.

---

## Final Merge Gate Checklist

Before merging each feature branch into `main`, confirm:

- [ ] All implementation pointers in the branch scope are complete.
- [ ] Backend APIs follow validation → service → repository.
- [ ] Frontend API calls follow input validation → API call → output validation/error normalization.
- [ ] No component or hook calls `fetch` directly.
- [ ] No router contains business logic or direct database queries.
- [ ] Answer correctness, hearts, XP, and streak are computed on the backend; correct answers are never sent to the client early.
- [ ] Relevant tests pass.
- [ ] Linting, formatting, and type checks pass where configured.
- [ ] The diff contains no unrelated changes, secrets, local databases, or generated artifacts.
- [ ] New UI matches the design tokens and uses original assets.
- [ ] Commits are focused and have meaningful messages.
- [ ] The pull request has been reviewed and checks have passed.
- [ ] The merge has been explicitly authorized.
- [ ] Local `main` has been updated before starting the next feature branch.
