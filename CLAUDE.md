# CLAUDE.md — Duolingo Clone Engineering Rules

This file is the source of truth for AI coding agents working in this repository. Read it before making changes and follow it for every implementation.

The owner must be able to explain every line of submitted code in an evaluation interview. Prefer simple, explicit, readable code over clever code. Never generate code that cannot be easily explained.

---

## 1. Project objective

Build an original, functional clone of the Duolingo web app that matches its look, feel, and core lesson/gamification loop.

**Stack**

- Frontend: Next.js (App Router), React, TypeScript (strict), Tailwind CSS
- Backend: Python, FastAPI
- Database: SQLite
- ORM: SQLAlchemy
- Backend validation: Pydantic
- Frontend validation: Zod

**Priorities, in order**

1. Lesson loop: lesson player with five exercise types, feedback bar, progress bar, hearts, completion.
2. Learning path: units and skills, locked/available/completed states, progress rings/crowns, top bar (streak, XP, hearts, gems).
3. Gamification: XP, streak, hearts regeneration/refill, daily goal, seeded leaderboard.
4. Persistence: all progress persists per user in SQLite.
5. Profile page, achievements, settings placeholders, modals, toasts.
6. UI fidelity to Duolingo (colors, chunky buttons, animations, mascot-style flourishes).
7. Bonus, only if time remains: responsive layout, dark mode, TTS audio, timed practice.

**Out of scope (placeholders only, "Coming Soon")**: speech recognition, purchases/Super, friends/social, multiple languages, real authentication. Use a single default logged-in learner.

Do not add infrastructure or features that are not needed for the assignment.

**Originality is mandatory.** Do not copy or structurally mimic existing Duolingo clone repositories or tutorials. Do not use Duolingo's logos, mascot artwork, or audio files. Draw original SVG/emoji-style mascot flourishes. Schema, API shape, and component structure must be our own design.

---

## 2. Non-negotiable architecture

### 2.1 Backend: every API follows three layers

```
Router/API -> Validation -> Service -> Repository -> Database
```

The router must not contain business logic or direct database queries.

1. **Validation layer**
   - Define request and response contracts as Pydantic schemas in `schemas/`.
   - Validate path, query, body, and response data at the API boundary.
   - Model exercise types as a Pydantic discriminated union on `type`, so each payload shape is validated.
   - Do not duplicate validation already guaranteed by database constraints; translate constraint failures into clear application errors.
2. **Service layer**
   - Owns business rules and use-case orchestration: unlock rules, hearts, XP, streaks, skill progress, answer checking.
   - Coordinates multiple repositories and owns transactions for multi-step use cases (for example, completing a lesson).
   - Must not depend on FastAPI `Request`, `Response`, or HTTP status codes.
   - Raises domain exceptions, not `HTTPException`.
3. **Repository layer**
   - Owns all SQLAlchemy queries and persistence.
   - Exposes intention-revealing methods (`get_by_id`, `list_for_course`, `upsert_daily_xp`).
   - No business rules, no HTTP concerns, no query construction leaking into services or routers.

The router stays thin: resolve dependencies, call the service, map results and exceptions to HTTP responses.

### 2.2 Frontend: every API operation follows three layers

```
Input validation -> API client call -> Output validation / error normalization
```

1. **Input validation**: validate parameters and payloads with reusable Zod schemas before sending. Infer TypeScript types from schemas.
2. **API call**: HTTP only through the shared API client (`lib/api-client.ts`). Components and hooks never call `fetch` directly or build endpoint URLs.
3. **Output validation and errors**: parse successful responses with Zod response schemas. Treat malformed responses as contract errors. Normalize backend, network, and validation failures into one typed error shape (`kind`: `http` | `network` | `contract`; plus `code`, `message`, `status`). UI components receive typed data or a typed error, never raw payloads.

---

## 3. Repository structure

```
.
├── CLAUDE.md
├── README.md
├── frontend/
│   ├── app/                      # routes: (main)/learn, lesson/[id], profile, leaderboard, settings
│   ├── components/               # shared UI: Button, ProgressBar, Modal, Toast, Mascot, TopBar
│   ├── features/
│   │   ├── path/                 # schemas.ts, types.ts, api.ts, hooks.ts, components/
│   │   ├── lesson/               # + exercise components, lesson state reducer, feedback bar
│   │   ├── gamification/         # streak, xp, hearts, daily goal
│   │   ├── leaderboard/
│   │   └── profile/
│   ├── lib/
│   │   ├── api-client.ts
│   │   └── api-error.ts
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── core/                 # config.py, errors.py, clock.py, constants.py
│   │   ├── db/                   # session.py, base.py, seed.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── repositories/
│   │   ├── services/
│   │   │   └── exercise_checkers/  # one checker per exercise type
│   │   └── routers/
│   ├── tests/
│   └── requirements.txt
└── .github/workflows/
```

Add feature files only when they contain meaningful code. No empty folders, empty abstractions, or one-file-per-function structures.

---

## 4. Dependency direction

- Routers depend on schemas, services, and dependency providers.
- Services depend on repositories, domain models, and application exceptions.
- Repositories depend on SQLAlchemy models and the session.
- Schemas never import routers, services, or repositories.
- Frontend UI depends on feature hooks/API functions and shared components.
- Frontend API functions depend on schemas and the shared API client.
- The API client never depends on React components.
- No circular imports. Backend and frontend never import each other.

---

## 5. Patterns (use only when they solve a real problem)

- **Dependency injection (preferred)**: FastAPI dependencies provide a request-scoped session, repositories, services, the current learner, and the `Clock`. Tests override these.
- **Repository (required)**: all DB access goes through repositories. No generic base repository unless it removes substantial repetition.
- **Service/use-case (required)**: one cohesive service per area (`PathService`, `LessonService`, `HeartsService`, `StreakService`, `LeaderboardService`). No giant `AppService`.
- **Strategy (justified here)**: five exercise types have interchangeable answer-checking algorithms. Use one checker per type behind a small registry keyed by exercise type. Do not add strategies elsewhere without a real need.
- **Clock abstraction (justified)**: all "today"/"now" logic goes through an injectable `Clock` so streak and heart regeneration are testable and a dev endpoint can shift the simulated date.
- **Factory/Adapter/Singleton**: do not add. No hand-written singletons. Sessions are request-scoped. Settings are one module-level immutable object.
- **Frontend**: feature modules; custom hooks for reusable stateful behavior; a `useReducer`-based lesson state machine for the lesson player; composition over inheritance. No global state library unless local state, URL state, and server-data hooks are insufficient.

---

## 6. API contracts and errors

- Plural resource paths under `/api`. Correct methods and status codes. Explicit response schemas; never return raw ORM objects.
- Status codes: 404 missing, 403 forbidden/locked, 409 state conflict, 422 invalid input.
- Error shape:

```json
{ "error": { "code": "OUT_OF_HEARTS", "message": "You have no hearts left." } }
```

- Planned error codes: `OUT_OF_HEARTS`, `LESSON_LOCKED`, `LESSON_ALREADY_COMPLETED`, `ATTEMPT_NOT_ACTIVE`, `INSUFFICIENT_GEMS`, `NOT_FOUND`.
- Never expose stack traces, SQL, or secrets.
- Bound pagination for list endpoints (leaderboard).

**Endpoint sketch (adjust, then document in README)**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/me` | Learner stats: XP, streak, hearts (regenerated), gems, daily goal |
| GET | `/api/course/path` | Units, skills, per-skill state and progress |
| POST | `/api/lessons/{id}/attempts` | Start an attempt; returns exercises **without answers** |
| POST | `/api/attempts/{id}/answers` | Check one answer; returns correctness, correct solution, hearts left |
| POST | `/api/attempts/{id}/complete` | Finish attempt; awards XP, updates streak and skill progress (idempotent) |
| POST | `/api/hearts/refill` | Mocked refill/practice (costs gems) |
| GET | `/api/leaderboard` | Weekly XP ranking (seeded + learner) |
| GET | `/api/profile` | Stats and achievements |
| PATCH | `/api/me/settings` | Daily goal and placeholder settings |
| POST | `/api/dev/clock` | Dev only: shift simulated date for streak testing |

**Server authority**: answer correctness, hearts, XP, and streak are computed on the backend. The client never submits XP, hearts, or "correct" flags, and never receives correct answers before submitting.

---

## 7. Domain rules that must be enforced

Tunable numbers live in `core/constants.py` and are listed in the README as assumptions. Defaults:

**Hearts**
- Max 5. A wrong answer costs 1. At 0 hearts the attempt ends as `failed` with no XP.
- Regeneration is timestamp-based and computed lazily on read (store `hearts` and `hearts_updated_at`; regenerate 1 heart per fixed interval, for example 30 minutes). No cron or background jobs.
- Mocked refill spends gems and sets hearts to max.

**XP and daily goal**
- Fixed base XP per completed lesson plus a bonus for a perfect lesson (no wrong answers).
- XP is recorded per day in `daily_xp` for the goal indicator and leaderboard.
- Daily goal options (for example 10/20/30/50 XP) are stored per learner.

**Streak**
- Based on the injected `Clock`, not `datetime.now()` called directly.
- Activity today with `last_active_date == today`: no change. `== yesterday`: increment. Otherwise: reset to 1.
- A streak extends only when a lesson is completed, not merely started.

**Path and progress**
- First skill is unlocked. A skill unlocks when the previous skill is completed.
- A skill is completed when all its lessons are completed; progress level/crowns derive from `lessons_completed`.
- Completing a lesson is idempotent per attempt: calling `complete` twice never awards XP twice.
- Only an `in_progress` attempt can receive answers or be completed.
- Locked lessons cannot be started (403 `LESSON_LOCKED`).

**Exercise answer checking** (server-side, one checker per type)
- Multiple choice: option id equals the correct option.
- Translate (word bank): ordered token list equals accepted answers; normalize case and trailing punctuation only.
- Match pairs: submitted pairs equal the defined pairs.
- Fill in the blank: selected/typed value is in the accepted set.
- Type the answer: normalized text is in the accepted answers.
- Normalization rules live in one shared function, not duplicated per checker.

---

## 8. Database and persistence

Design the schema deliberately. It is evaluated.

**Core tables (relationships)**

- `users`: xp_total, streak, last_active_date, hearts, hearts_updated_at, daily_goal, gems
- `courses` → `units` → `skills` → `lessons` → `exercises` (exercise has `type` and a JSON `payload`, plus `position`)
- `user_skill_progress`: user, skill, lessons_completed (unique per user+skill)
- `lesson_attempts`: user, lesson, status (`in_progress` | `completed` | `failed`), xp_earned, hearts_lost, started_at, completed_at
- `attempt_answers` (optional): attempt, exercise, is_correct, submitted_at
- `daily_xp`: user, date, xp (unique per user+date)
- `achievements`, `user_achievements` (unique per user+achievement)
- `leaderboard_entries` or seeded users in `users`, ranked by weekly sum of `daily_xp`

**Rules**
- Explicit foreign keys and relationships. Enable `PRAGMA foreign_keys=ON` for every SQLite connection.
- Indexes on foreign keys and frequently filtered columns (`user_id`, `lesson_id`, `date`).
- Unique and check constraints for invariants (hearts between 0 and max, xp non-negative, ordering uniqueness within a parent).
- JSON payloads are validated through Pydantic on seed and on read; never trust raw JSON blindly.
- Create the schema reproducibly (Alembic or a documented `create_all` init). Document whichever is used.
- The seed script is deterministic and idempotent: one language, a few units and skills, varied exercises, a default learner with partial progress, and seeded leaderboard users.
- Centralize the database path in config. No second database path in other modules. Do not commit local `.db` files.

---

## 9. UI fidelity rules

The goal is to feel like Duolingo, not a generic quiz app.

- Centralize design tokens in `tailwind.config.ts`; never scatter raw hex values in components. Approximate palette:
  - Green `#58CC02` (shadow `#58A700`), blue `#1CB0F6` (shadow `#1899D5`), red `#FF4B4B` (shadow `#EA2B2B`), yellow `#FFC800`, orange `#FF9600`, purple `#CE82FF`
  - Text `#4B4B4B`, muted `#777777`, borders `#E5E5E5`, background `#FFFFFF` / `#F7F7F7`
  - Feedback bar: correct bg `#D7FFB8`, incorrect bg `#FFDFE0`
- Font: Nunito (free stand-in for Duolingo's custom typeface), heavy weights for headings and buttons.
- Signature elements to get right first: chunky buttons with a solid 4px bottom border that depresses on press, 2px bordered cards with large radii, the zigzag path with round skill nodes and progress rings, the feedback bar sliding up from the bottom, top bar with streak/XP/hearts/gems, lesson progress bar with the heart counter, celebratory lesson-complete and out-of-hearts modals.
- Animate sparingly and purposefully (feedback bar slide, button press, progress fill, node pop). Respect `prefers-reduced-motion`.
- Mascot-style flourishes use original artwork only.
- Shared primitives (`Button`, `ProgressBar`, `Modal`, `Toast`, `ProgressRing`) are built once and reused.
- Accessibility: semantic HTML, labeled inputs, keyboard-operable exercises (Enter to check/continue), visible focus, meaningful alt text.
- Responsive design and dark mode are bonus; build with tokens so adding them is cheap.

---

## 10. Code quality and style

- Small, cohesive files. Descriptive names. Straightforward control flow.
- Minimal comments, only for non-obvious "why". Docstrings only for public or non-obvious interfaces and tricky business rules (hearts regeneration, streak transitions).
- No dead code, commented-out code, unused imports/variables, debug prints, or non-actionable TODOs.
- Do not duplicate schemas, constants, validation rules, error mapping, or query logic.
- Catch specific exceptions. Do not swallow exceptions or return fake success.
- Use structured logging, never `print()`. Never log secrets.
- Secrets in environment variables; commit `.env.example`, never `.env`.
- Pin dependencies; do not add a dependency for something the current stack does cleanly.

**Python**: type hints on public functions, services, repositories, and dependencies; PEP 8; ruff (lint and format); mypy where practical; pytest; no mutable default arguments.

**TypeScript/React**: strict mode; no `any` (use `unknown` and validate); Zod at external boundaries; ESLint and Prettier; no business rules or raw HTTP in presentation components; do not suppress errors without a narrow, documented reason.

---

## 11. Testing expectations

Test behavior where it belongs, using a temporary test database independent of execution order.

- **Service tests (highest priority)**: hearts loss and lazy regeneration, streak transitions (same day, next day, gap), XP awarding and idempotent completion, unlock progression, out-of-hearts failure, refill gem cost.
- **Exercise checker tests**: one set per exercise type including normalization edge cases.
- **Repository tests**: persistence, uniqueness, `daily_xp` upsert, leaderboard aggregation.
- **API tests**: status codes, response schemas, error shape, that answers are never leaked in lesson payloads, dependency overrides with a fake `Clock`.
- **Frontend tests**: Zod input/response failures, API client error normalization, lesson reducer transitions (check, correct, wrong, lose heart, finish).

---

## 12. Checks before completing any task

1. Frontend: ESLint, Prettier check, `tsc --noEmit`, Next.js build.
2. Backend: ruff lint and format check, mypy if configured, pytest, app startup / OpenAPI generation.
3. Inspect `git diff` and `git status` for secrets, `.db` files, and generated artifacts.
4. Resolve new warnings and errors you introduced.

Do not claim a check passed unless it actually ran and passed. If a check cannot run, say why. Do not add fake tests, blanket lint suppressions, or meaningless comments to influence scan scores.

`.gitignore` must cover `.env`, `.venv`, `__pycache__`, `.next`, `node_modules`, coverage, build output, and local database files.

---

## 13. AI agent workflow

**Before editing**
1. Inspect the repository and follow existing conventions.
2. Identify the relevant frontend and backend modules and trace the current API flow.
3. Reuse existing schemas, services, repositories, and the API client.
4. For multi-file changes, state a short plan first.

**While editing**
1. Make the smallest complete change.
2. Preserve the three backend layers and three frontend API layers.
3. Do not rewrite unrelated files or change public contracts without reason.
4. Do not add dependencies or patterns without explaining their value.
5. Keep code understandable enough for the owner to explain line by line.

**After editing**
1. Run the relevant checks.
2. Summarize files changed, behavior added, checks actually run, and limitations.

If a requirement is ambiguous, choose the simplest implementation consistent with the assignment and record the assumption in the README. Ask before destructive changes or introducing a major dependency.

---

## 14. Definition of done

**Backend API feature**
- [ ] Request and response schemas exist
- [ ] Router delegates to a service
- [ ] Service holds the business rules
- [ ] Repository owns database access
- [ ] Errors map to the consistent error shape
- [ ] Server-authoritative rules enforced (answers, hearts, XP, streak)
- [ ] Tests cover key success and failure paths

**Frontend API feature**
- [ ] Input validated with Zod
- [ ] Request goes through the shared API client
- [ ] Response validated with Zod
- [ ] Errors normalized into the shared error shape
- [ ] UI handles loading, success, empty, and error states
- [ ] No component makes a raw HTTP request
- [ ] Matches Duolingo's look and feel for that screen

---

## 15. Git workflow

Never develop directly on `main`. `main` stays runnable and submission-ready.

**Branch prefixes** (lowercase kebab-case): `feature/`, `fix/`, `refactor/`, `docs/`, `test/`, `chore/`.

**Milestone branches for this build** (create each when its work starts, not all at once)
- `chore/project-setup`
- `feature/backend-foundation` (models, schema, seed, DI, error handling)
- `feature/path-api-and-ui`
- `feature/lesson-player`
- `feature/gamification`
- `feature/profile-and-leaderboard`
- `feature/ui-polish`
- `chore/deployment`
- `docs/readme-and-setup`

**Workflow**
1. Run `git status`; never discard or overwrite uncommitted user work.
2. Branch from the latest `main`.
3. Implement incrementally, keeping frontend, backend, tests, and docs for one feature together.
4. Verify (section 12) before committing.
5. Commit with Conventional Commits: `feat: add lesson attempt endpoints`, `fix: stop double XP on repeat completion`, `test: cover streak reset after a gap`, `docs: document hearts regeneration`.
6. Do not amend, reset, rebase, or force-push shared history without explicit permission. Do not push or merge unless authorized.
7. Never run destructive commands (`git reset --hard`, `git clean -fd`, branch deletion) when there may be uncommitted or unmerged work. Ask first.
8. Report branch name, commit hashes, checks run, and whether work is committed, pushed, or merged. Never claim an operation succeeded unless it did.

Under a tight deadline, use one focused branch per meaningful milestone rather than per tiny edit.

---

## 16. Deployment and README requirements

Deploy early, not last. Verify the hosted build after each milestone.

- Frontend on Vercel/Netlify; backend on Render/Railway/similar. Configure the API base URL through environment variables. Confirm CORS and the SQLite file's persistence behavior on the chosen host, and document it.
- The README must include: setup and run instructions, tech stack, architecture overview, database schema (with a diagram or table list), API overview, tunable constants and assumptions (hearts, regen interval, XP values, skill completion rule, failure behavior, how simulated time works), what is mocked, and live demo and repo links.

---

**Golden rule**: prefer simple, explicit, testable code over clever abstractions. The architecture must make changes safer and reuse real, not merely increase the number of files.