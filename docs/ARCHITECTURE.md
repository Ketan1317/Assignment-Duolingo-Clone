# High-Level Design (HLD) — Duolingo Web App Clone

**Status:** Binding Target Architecture  
**Sources of Truth:** [`CLAUDE.md`](../CLAUDE.md) and [`implementation_plan.md`](../implementation_plan.md)  
**Design Rule:** *Design for scale, build for the assignment.* Every scalability element is tagged **(a)** Implemented Now at negligible cost, **(b)** Seam for localized future evolution, or **(c)** Roadmap Only (deferred infrastructure).

---

## 1. Goals, Non-Goals, and Assumed Non-Functional Requirements

### 1.1 Product & Engineering Goals
- Deliver a high-fidelity Duolingo web learning loop: inspect zigzag learning path -> start unlocked lesson -> complete all 5 interactive exercise types -> receive server-verified immediate feedback -> lose/regenerate/refill hearts -> earn XP -> extend streak & update leaderboard/achievements.
- Maintain strict separation of concerns:
  - Backend: `Router -> Validation (Pydantic) -> Service -> Repository -> Database`
  - Frontend: `Input Validation (Zod) -> API Client -> Output Validation (Zod) / Normalized Error`
- Guarantee server authority for correctness, hearts, XP, streaks, unlock progression, and idempotency.
- Ensure every module is concise, readable, testable, and explainable line-by-line during an evaluation interview.

### 1.2 Explicit Non-Goals (Out of Scope / Placeholders)
- Multi-language enrollment flows (seeded Spanish `es-en` only; "Add a new course" shows placeholder modal/card).
- Real authentication / OAuth / multi-tenancy (uses one dependency `get_current_learner` resolving the default learner).
- Real payment processing / Super Duolingo subscription billing ("Coming Soon" cards + mocked gem refills).
- Live WebSocket friend activity / social graph and real speech recognition microphone scoring.

### 1.3 Assumed Non-Functional Requirements (NFRs)
*(Assumptions scoped for a take-home evaluation deployment on single-node hosting)*:

| NFR | Assumed Target | Rationale |
|---|---|---|
| Read API latency (p95) | `< 100 ms` (`/api/me`, `/api/course/path`, `/api/leaderboard`) | Bounded SQLite queries (`1–3` indexed queries per endpoint) + eager loading |
| Write API latency (p95) | `< 150 ms` (`/answers`, `/complete`) | Single-transaction SQLite WAL writes (`busy_timeout=5000ms`) |
| Expected evaluation concurrency | `1–20` concurrent users / `<= 50 RPS` | Single Uvicorn worker on Render/Railway + SQLite WAL handles concurrent reads smoothly |
| Availability & Durability | Persistent disk mounted on host | SQLite WAL + foreign keys + explicit transactions prevent torn progress |
| Client First Contentful Paint | `< 1.5 s` on broadband | Next.js App Router code-splitting (`(main)` vs `/lesson/*`) + `next/font` Nunito + inline SVGs |
| Accessibility | WCAG 2.1 AA baseline | Keyboard navigation (`Enter` check/continue, `1-4` select), focus rings, `prefers-reduced-motion` |

---

## 2. System Context and Container Overview

```mermaid
flowchart TB
    Learner["Learner Browser<br/>(Desktop / Tablet / Mobile)"]

    subgraph SolidMVP["MVP Containers (Built Now)"]
        FE["Next.js App Router Frontend<br/>(TypeScript, Tailwind CSS, Zod, TanStack Query, useReducer)<br/>Vercel / Node Host"]
        BE["FastAPI Modular Monolith<br/>(Routers, Pydantic, Services, Checkers, Repositories)<br/>Render / Railway"]
        DB[("SQLite Database<br/>(WAL Mode, FK=ON, Alembic Migrations)<br/>Persistent Volume")]
    end

    subgraph FutureDash["Future Containers (Stage 1-4 Roadmap Only)"]
        PG[("PostgreSQL Primary +<br/>Read Replica")]
        REDIS[("Redis Cache &<br/>Sorted Set Leaderboard")]
        QUEUE["Background Worker Queue<br/>(Notifications / Analytics)"]
        AUTH["OAuth2 / OIDC Identity Provider"]
    end

    Learner -->|"HTTPS / JSON (CORS allowlist)"| FE
    Learner -->|"Direct Client REST calls<br/>via api-client.ts"| BE
    BE -->|"SQLAlchemy 2.0 (Portable SQL)"| DB

    BE -.->|"Stage 1"| PG
    BE -.->|"Stage 2"| REDIS
    BE -.->|"Stage 3"| QUEUE
    FE -.->|"Stage 4"| AUTH
    BE -.->|"Stage 4 JWT"| AUTH

    classDef solid fill:#f4fbf0,stroke:#58a700,stroke-width:2px,color:#1f2937
    classDef dashed fill:#f8fafc,stroke:#94a3b8,stroke-width:2px,stroke-dasharray: 5 5,color:#475569
    class FE,BE,DB solid
    class PG,REDIS,QUEUE,AUTH dashed
```

*(Note: solid boxes represent MVP components; dashed boxes represent Stage 1–4 future roadmap systems only.)*

---

## 3. Backend Component Architecture

Every HTTP endpoint flows strictly downward through four architectural rings with zero reverse imports.

```mermaid
flowchart LR
    subgraph API["1. Router / HTTP Layer"]
        R1["routers/me.py"]
        R2["routers/path.py"]
        R3["routers/lesson.py"]
        R4["routers/gamification.py"]
        R5["routers/health.py"]
    end

    subgraph VAL["2. Validation & DI Boundaries"]
        SCH["schemas/*<br/>(Discriminated Unions, ErrorEnvelope)"]
        DEP["core/dependencies.py<br/>(get_db, get_clock, get_current_learner)"]
        ERR["core/errors.py<br/>(Domain Exceptions -> JSON Error Shape)"]
    end

    subgraph SVC["3. Service & Domain Logic Layer"]
        PS["PathService"]
        LS["LessonService"]
        HS["HeartsService"]
        SS["StreakService"]
        GS["GamificationService"]
        LBS["LeaderboardService"]
        AS["AchievementService + Strategy Rules"]
        CHK["exercise_checkers/ Registry + normalize_text"]
    end

    subgraph REPO["4. Repository Layer"]
        UR["UserRepository"]
        CR["CourseRepository"]
        AR["AttemptRepository"]
        GR["GamificationRepository"]
        LBR["LeaderboardRepository"]
    end

    DB[("SQLite / SQLAlchemy 2.0")]

    API --> VAL
    API --> SVC
    SVC --> REPO
    SVC --> CHK
    REPO --> DB
```

### Dependency & Layer Rules
- **Routers (`app/routers/`)**: Resolve dependencies via `Depends`, call a single service method, return typed Pydantic response models. Never import `sqlalchemy` or `models`, never contain business logic, and rely on central exception handlers in `core/errors.py`.
- **Schemas (`app/schemas/`)**: Pure Pydantic DTOs. Model exercise payloads and answers via `Annotated[..., Field(discriminator="type")]`. Zero imports from routers, services, or repositories.
- **Services (`app/services/`)**: Own use-case orchestration, domain invariants, pure calculation helpers (`regenerate_hearts_pure`, `next_streak`, `xp_for_attempt`), and Unit-of-Work transaction boundaries (`commit()` once at use-case completion, `rollback()` on failure). Zero imports from `fastapi` (`Request`, `Response`, `HTTPException`).
- **Repositories (`app/repositories/`)**: Own all SQLAlchemy queries, eager loading (`selectinload`), `flush()`, and uniqueness translation. Zero business rules and zero `commit()` calls.
- **Clock (`app/core/clock.py`)**: `Clock` protocol (`now_utc()`, `today_for_tz(tz)`), `SystemClock`, and `OffsetClock` injected through FastAPI dependencies so tests and `POST /api/dev/clock` control time deterministically.

---

## 4. Key Runtime Flows

### Start Lesson -> Check Answer -> Complete Lesson Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Learner
    participant UI as "LessonPlayer (useReducer)"
    participant API as "api-client + Zod"
    participant Router as "routers/lesson.py"
    participant Svc as "LessonService"
    participant Check as "Checker Registry"
    participant Repo as "Repositories"
    participant DB as "SQLite"

    Learner->>UI: Click START on available lesson
    UI->>API: startAttempt(lessonId)
    API->>Router: POST /api/lessons/{id}/attempts
    Router->>Svc: start_attempt(user, lesson_id)
    Svc->>Repo: regenerate hearts, fetch lesson + exercises + progress
    alt Lesson locked
        Svc-->>Router: raise LessonLockedError (403 LESSON_LOCKED)
    else Hearts == 0
        Svc-->>Router: raise OutOfHeartsError (409 OUT_OF_HEARTS)
    else Unlocked & hearts > 0
        Svc->>Repo: create LessonSession (in_progress) & commit()
        Svc-->>UI: 200 LessonStartResponse (answers stripped)
    end

    loop For each exercise
        Learner->>UI: Select/type answer & press Check
        UI->>API: submitAnswer(attemptId, payload)
        API->>Router: POST /api/attempts/{id}/answers
        Router->>Svc: submit_answer(attempt_id, req)
        Svc->>Repo: check idempotency key / active state
        Svc->>Check: check(exercise, answer)
        alt Wrong answer
            Svc->>Svc: deduct 1 heart; if 0 -> mark attempt FAILED
        end
        Svc->>Repo: insert ExerciseAttempt & commit()
        Svc-->>UI: 200 AnswerResponse (is_correct, correct_display, hearts_remaining)
    end

    Learner->>UI: Click Continue after final exercise
    UI->>API: completeAttempt(attemptId)
    API->>Router: POST /api/attempts/{id}/complete
    Router->>Svc: complete_attempt(attempt_id)
    rect rgb(235, 250, 230)
        Note over Svc,DB: Single Atomic Transaction
        Svc->>Repo: Conditional mark completed (WHERE status='in_progress')
        Svc->>Repo: Upsert UserLessonProgress & unlock next global lesson
        Svc->>Repo: Insert XpTransaction + upsert DailyActivity
        Svc->>Svc: Advance streak via Clock & evaluate Achievements
        Svc->>Repo: commit()
    end
    Svc-->>UI: 200 CompleteLessonResponse
    UI->>UI: Dispatch FINISH & invalidate ["me","path","leaderboard","profile"]
```

---

## 5. Data Architecture & Growth Estimates

### Full Entity-Relationship Diagram

```mermaid
erDiagram
    COURSES ||--o{ UNITS : contains
    UNITS ||--o{ SKILLS : groups
    SKILLS ||--o{ LESSONS : contains
    LESSONS ||--o{ EXERCISES : contains
    EXERCISES ||--o{ EXERCISE_OPTIONS : presents

    COURSES ||--o{ USERS : active_course
    USERS ||--o{ USER_LESSON_PROGRESS : tracks
    LESSONS ||--o{ USER_LESSON_PROGRESS : node_state

    USERS ||--o{ LESSON_SESSIONS : attempts
    LESSONS ||--o{ LESSON_SESSIONS : attempted_for
    LESSON_SESSIONS ||--o{ EXERCISE_ATTEMPTS : records
    EXERCISES ||--o{ EXERCISE_ATTEMPTS : answered_in

    USERS ||--o{ DAILY_ACTIVITY : earns_daily
    USERS ||--o{ XP_TRANSACTIONS : ledger
    LESSON_SESSIONS ||--o{ XP_TRANSACTIONS : awards_for
    USERS ||--o{ USER_ACHIEVEMENTS : earns
    ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : unlocked_by
```

### Read/Write Patterns & Growth Estimate (Single Learner / Cohort of 1,000 Users)

| Table | Pattern | Key Indexes | Assumed Growth / Year |
|---|---|---|---|
| `courses`, `units`, `skills`, `lessons`, `exercises`, `exercise_options` | Read-heavy, static after seed **(b)** | Unique order constraints (`uq_unit_course_order`, `uq_skill_unit_order`, `uq_lesson_skill_order`, `uq_exercise_lesson_order`) | `< 10 KB`–`1 MB` (static curriculum) |
| `users` | Read/write per request | `PK`, `uq(username)`, `idx_users_weekly_xp` | `~1 MB` per 5,000 users |
| `user_lesson_progress` | Read on `/path`; upsert on `/complete` | `uq(user_id, lesson_id)`, `idx_ulp_user_status` | `~12 rows/user` (`< 2 MB`) |
| `lesson_sessions` | Insert on start; conditional update on finish | `idx_sessions_user_status` | `~100 rows/user/yr` (`~15 MB`) |
| `exercise_attempts` | Append on answer check | `uq(session_id, idempotency_key)`, `idx_attempt_exercise` | `~500–800 rows/user/yr` (`~100 MB`) |
| `daily_activity` | Upsert on completion; 7-day read on leaderboard/profile | `uq(user_id, activity_date)`, `idx_daily_date` | `<= 365 rows/user/yr` (`~20 MB`) |
| `xp_transactions` | Append once per completion | `uq(session_id, source)` | `~100 rows/user/yr` (`~10 MB`) |
| `achievements`, `user_achievements` | Read on profile; upsert on completion | `uq(user_achievement)` | `< 1 MB` |

---

## 6. Performance Design & Query Budget

Every endpoint avoids N+1 queries using `selectinload` and bounded queries.

| Endpoint | Query Budget | Strategy **(a)** |
|---|---|---|
| `GET /api/me` | `2` queries | Fetch learner + today's `daily_activity` (`xp_earned` & `lessons_completed`) |
| `PATCH /api/me/settings` | `2` queries | Update learner + read `daily_activity` summary |
| `GET /api/course/path` | `3–4` queries | Load course -> units -> skills -> lessons via `selectinload` (exercises explicitly omitted!) + load user's `user_lesson_progress` rows |
| `POST /api/lessons/{id}/attempts` | `4` queries | Fetch learner, lesson (`selectinload` exercises + options), progress, insert `LessonSession` |
| `POST /api/attempts/{id}/answers` | `4–5` queries | Fetch session (`in_progress`), check idempotency row, fetch exercise + options, insert `ExerciseAttempt` |
| `POST /api/attempts/{id}/complete` | `6–8` queries | Atomic conditional update `WHERE status = 'in_progress'`, progress upsert + next lesson lookup, `XpTransaction` + `DailyActivity` upsert, `Achievement` evaluation |
| `GET /api/leaderboard` | `2` queries | Aggregated weekly XP query over `daily_activity` (rolling 7 days) + bounded `LIMIT/OFFSET` |
| `GET /api/profile` | `4` queries | Learner summary + completed count + 7-day history + `user_achievements` join |

---

## 7. Scalability Design & Phased Scaling Roadmap

### 7.1 Scalability Classification Table

| Capability | Label | Where Addressed |
|---|---|---|
| Explicit foreign keys, composite & FK indexes (`idx_users_weekly_xp`, `idx_ulp_user_status`, `idx_sessions_user_status`) | **(a)** | `models/*.py`, Alembic migration |
| Eager loading (`selectinload`) preventing N+1; path endpoint excludes exercises | **(a)** | `repositories/course_repo.py`, `path_service.py` |
| Lazy timestamp-based heart regeneration (`hearts`, `last_heart_lost_at`) without background cron jobs | **(a)** | `services/hearts_service.py` |
| Idempotent writes (`idempotency_key` unique constraint, `uq_xp_session_source`, conditional `UPDATE WHERE status='in_progress'`) | **(a)** | `attempt_repo.py`, `lesson_service.py` |
| Bounded pagination (`limit`/`offset` capped at `<= 100`) on `GET /api/leaderboard` | **(a)** | `leaderboard_service.py`, `leaderboard_repo.py` |
| Stateless API processes (Clock dev offset stored cleanly / injectable `Clock` dependency; no per-user RAM state) | **(a)** | `core/clock.py`, `core/dependencies.py` |
| Portable SQLAlchemy 2.0 queries (no SQLite-specific SQL expressions in app code) | **(a)** | `repositories/*.py` |
| Immutable course tree returned by `CourseRepository.get_course_tree()` ready for in-memory/Redis caching | **(b)** | `repositories/course_repo.py` |
| Single `get_current_learner()` identity dependency ready to validate JWT/session cookies | **(b)** | `core/dependencies.py` |
| `LeaderboardRepository` interface isolating weekly aggregation query | **(b)** | `repositories/leaderboard_repo.py` |
| Multi-course & multi-language schema (`course_id` on `units`, `courses.code`/`language`, `users.active_course_id`) | **(b)** | `models/course.py`, `models/user.py` |
| Exercise payload `schema_version` inside JSON payloads | **(b)** | `schemas/lesson.py`, `models/course.py` |
| PostgreSQL migration & connection pooling | **(c)** | Scaling Roadmap Stage 1 |
| Redis course cache & Redis `ZSET` live leaderboard | **(c)** | Scaling Roadmap Stage 2 |
| Background job queue (email reminders, push streak warnings, analytics fan-out) & read replicas | **(c)** | Scaling Roadmap Stage 3 |
| Real OAuth2/JWT auth, multi-course UI switcher, CDN audio/illustration delivery | **(c)** | Scaling Roadmap Stage 4 |

### 7.2 Scaling Roadmap
- **Stage 0 (MVP — Current):** Single FastAPI container + SQLite WAL on persistent volume + Next.js static/SSR frontend on Vercel.
- **Stage 1 (PostgreSQL Migration):** *Trigger:* Multi-instance horizontal scaling or write lock contention (`> 100 concurrent writers`). *Change:* Point `DATABASE_URL` to managed PostgreSQL with `pool_size`, run `alembic upgrade head`. *Files:* `core/config.py`, `core/database.py`, `alembic/`. *Risk:* Low (queries are portable SQL).
- **Stage 2 (Caching & Redis Leaderboard):** *Trigger:* `GET /course/path` or `GET /leaderboard` p95 exceeds `150 ms` at `> 50k` active users. *Change:* Cache `CourseRepository.get_course_tree()` in Redis (`TTL 1h`) and swap `LeaderboardRepository` to `ZINCRBY`/`ZREVRANGE`. *Files:* `course_repo.py`, `leaderboard_repo.py`. *Risk:* Cache invalidation on rare curriculum updates.
- **Stage 3 (Async Workers & Read Replicas):** *Trigger:* Notification/analytics fan-out slows `/complete` or read load saturates primary DB. *Change:* Route `SELECT` queries (`path`, `profile`, `leaderboard`) to read replica; publish completion events to Celery/RQ worker. *Files:* `core/database.py`, `services/lesson_service.py`. *Risk:* Eventual consistency (`< 1s`) on leaderboard updates.
- **Stage 4 (Real Auth, Multi-Course & CDN):** *Trigger:* Public launch. *Change:* Swap `get_current_learner()` to validate JWT from OIDC provider; enable course enrollment table & audio CDN URLs. *Files:* `core/dependencies.py`, auth middleware.

---

## 8. Deployment View

```mermaid
flowchart LR
    subgraph Client["User Browser"]
        B["Desktop / Mobile Browser"]
    end
    subgraph Vercel["Vercel (Frontend Hosting)"]
        NX["Next.js App Router<br/>NEXT_PUBLIC_API_BASE_URL"]
    end
    subgraph Render["Render / Railway (Backend Hosting)"]
        FA["Uvicorn + FastAPI<br/>ENVIRONMENT=production<br/>CORS_ORIGINS=https://app.vercel.app"]
        VOL[("/data/duolingo.db<br/>Persistent Disk Mount")]
    end

    B -->|"HTTPS"| NX
    B -->|"HTTPS REST + CORS"| FA
    FA -->|"SQLite WAL"| VOL
```

*(Future production deployment replaces `/data/duolingo.db` with managed PostgreSQL + Redis + CDN in front of Next.js.)*

---

## 9. Security, Reliability, and Observability Seams

- **Request Correlation & Logging:** Middleware assigns `X-Request-Id` on every request/response and logs structured JSON/kv metrics (method, path, status, duration_ms, request_id) via Python `logging` (no `print()`).
- **Error Confidentiality:** Domain errors map strictly to `{ "error": { "code": "...", "message": "..." } }`. Unhandled exceptions and SQL errors return generic 500 JSON without stack traces, SQL queries, or secrets.
- **Server Authority:** Client cannot pass `is_correct`, `xp`, `hearts`, or `streak`. Correct answers are excluded from start/resume DTOs.
- **GZip & CORS:** `GZipMiddleware` enabled for payloads `>= 500 bytes`; CORS allowlist driven by `settings.cors_origins_list`.
- **Dev Endpoint Guard:** `POST /api/dev/clock` rejects requests with `403` when `settings.environment == "production"`.

---

## 10. Architecture Decision Records (ADRs)

1. **ADR-001 — Modular Monolith over Microservices:** Keeps `lesson`, `path`, `gamification`, `leaderboard`, and `profile` atomic inside one SQLite transaction with zero network hops or distributed transaction overhead.
2. **ADR-002 — TanStack Query (`@tanstack/react-query`) for Server State:** Adopted for automatic query caching, stale-while-revalidate deduplication, and multi-query invalidation (`["me", "path", "leaderboard", "profile"]`) after lesson completion or heart refill, eliminating duplicated custom fetch/loading/error effects across 7 pages.
3. **ADR-003 — `useReducer` State Machine for Lesson Player:** Lesson lifecycle (`idle -> loading -> answering -> checking -> feedback -> out_of_hearts | finished`) has tightly coupled state transitions and keyboard guardrails best governed by an explicit deterministic reducer rather than scattered `useState` hooks.
4. **ADR-004 — Alembic Migrations + Idempotent Startup Seeding:** Reproducible schema creation in production (`alembic upgrade head`) paired with deterministic `seed_database()` guarded by `AUTO_SEED` for zero-config local/evaluation startup.
5. **ADR-005 — Dual Canonical + Compatibility Considerations:** Follow `CLAUDE.md` Section 6 canonical routes (`/api/lessons/{id}/attempts`, `/api/attempts/{id}/answers`, `/api/attempts/{id}/complete`, `/api/dev/clock`) cleanly across both backend routers and frontend `features/*/api.ts`.

---

## 11. State Diagrams (Core Lifecycles)

```mermaid
stateDiagram-v2
    direction LR
    [*] --> locked : Prerequisite unfinished
    locked --> available : Prior lesson/skill completed
    available --> completed : Attempt completed successfully
    completed --> completed : Replayed for practice/crown
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> in_progress : POST /lessons/{id}/attempts
    in_progress --> in_progress : Answer checked (hearts > 0)
    in_progress --> failed : Wrong answer drops hearts to 0
    in_progress --> completed : POST /attempts/{id}/complete (idempotent)
```

```mermaid
stateDiagram-v2
    direction LR
    [*] --> loading : Mount / fetch attempt
    loading --> out_of_hearts : 409 OUT_OF_HEARTS
    loading --> answering : Attempt loaded
    answering --> checking : Submit answer / press Enter
    checking --> feedback : AnswerResponse (hearts > 0)
    checking --> out_of_hearts : hearts_remaining == 0
    feedback --> answering : Continue & queue non-empty
    feedback --> completing : Continue & queue empty
    completing --> finished : CompleteLessonResponse
    out_of_hearts --> answering : Refill hearts / Retry
```

---

## 12. Proposed Amendments to `CLAUDE.md` or `implementation_plan.md`

- None blocking. Added `GET /api/attempts/{id}` and `POST /api/practice/attempts` alongside `CLAUDE.md` Section 6's `/api/lessons/{id}/attempts` to preserve browser-refresh resume and timed/untimed practice mode without breaking server authority.
