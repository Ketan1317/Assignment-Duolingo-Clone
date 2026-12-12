# Design Prompts — Duolingo Clone (HLD + LLD, then implementation kickoff)

Use **Prompt 1** first. Review the docs it produces. Then use **Prompt 2** to start building, one feature at a time.

Both prompts assume `CLAUDE.md` and `implementation_plan.md` are in the repository root. (If your plan file is still named `PLAN.md`, rename it or edit the filename in the prompts.)

---

## Prompt 1 — Architecture design (HLD + LLD), docs only

````text
# ROLE
You are a principal software architect pairing with me on a Duolingo-style web app. This is a ~24-hour take-home assignment evaluated on: functionality, UI/UX fidelity, database design, API design, code quality, modularity, and my ability to explain every line in an interview.

# STEP 0 — READ FIRST (MANDATORY, BINDING)
Read these completely before writing anything:
1. CLAUDE.md — engineering rules (three-layer backend, three-layer frontend, patterns policy, error contract, testing, Git workflow).
2. implementation_plan.md — the 9 features, pointer IDs (B1..R7), acceptance criteria, time budget, merge gate.

These two files are the source of truth. If your design conflicts with either, THEY WIN. Do not silently deviate. If you believe something should change, record it under "Proposed Amendments" at the end of the relevant doc and leave the originals untouched.

# TASK
Produce DESIGN DOCUMENTATION ONLY: a High-Level Design (HLD) and a Low-Level Design (LLD). No application code, no scaffolding, no dependency installs.

The design must be scalable, performant, and open to future growth, but the IMPLEMENTATION must stay assignment-sized.

# THE SCALABILITY RULE (resolves the conflict with CLAUDE.md)
CLAUDE.md forbids infrastructure and features that are not needed. So:

  DESIGN for scale. BUILD for the assignment.

Every scalability idea must fall into exactly one bucket:
  (a) IMPLEMENTED NOW at no meaningful extra cost (indexes, eager loading, stateless API, lazy hearts regeneration, bounded pagination, portable SQL).
  (b) A SEAM: an interface, config boundary, or table design that makes the future change local to one module. Document the seam, do not build the future thing.
  (c) ROADMAP ONLY: needs new infrastructure (Redis, Postgres, queue, CDN, load balancer, read replicas). It appears only in the Scaling Roadmap with trigger, change, and files touched. It is NOT added to implementation_plan.md.

Label every scalability item (a), (b), or (c). Do not add anything to the MVP scope beyond what implementation_plan.md already lists, except the small justified additions I pre-approve below.

# PRE-DECIDED DECISIONS (do not re-litigate; challenge only with a concrete technical reason)

Backend
- Modular monolith. One FastAPI app, modules by domain: path, lesson, gamification, leaderboard, profile. Keep the folder layout from CLAUDE.md section 3; group by domain through file naming, not new top-level folders.
- Stateless API: no per-user state in process memory. All state lives in the database so the API can be scaled horizontally later.
- SQLAlchemy 2.0 style. DATABASE_URL comes from one settings object. Queries must be portable SQL (no SQLite-only features) so moving to PostgreSQL is a config plus migration change. SQLite pragmas: foreign_keys=ON, WAL journal mode, busy_timeout.
- Alembic for migrations (justified: portability and reproducible schema). If you judge it too costly for the time budget, say so in a decision record and propose the documented create_all fallback allowed by CLAUDE.md.
- All timestamps stored in UTC. "Today" always comes from the injectable Clock in the app timezone. Nothing calls datetime.now() directly.
- Server is authoritative for answer correctness, hearts, XP, and streak. Lesson payloads never include correct answers.
- Persist per-answer records in attempt_answers with a unique constraint on (attempt_id, exercise_id): this makes double-click and retry safe and gives analytics later.
- Attempt lifecycle is a state machine (in_progress -> completed | failed) enforced in one place, using a conditional update (UPDATE ... WHERE status = 'in_progress') to stay safe under concurrent requests. Lesson completion is idempotent.
- Leaderboard: aggregate weekly XP from the small, pre-aggregated daily_xp table (unique user_id+date, indexed by date). Hide it behind a LeaderboardRepository interface so it can later move to a Redis sorted set or a materialized weekly table.
- Course structure (units/skills/lessons) is read-mostly and immutable at runtime. Load it through ONE repository method that returns an immutable result so it is cacheable later (seam only; do NOT implement caching now).
- The path endpoint must not return exercises. Exercises are fetched per lesson, only when an attempt starts.
- No N+1 queries: use explicit eager loading. Include the intended query count per endpoint in the LLD.
- Identity is resolved in exactly one dependency (get_current_learner). Real auth later means swapping that one function. Dev-only endpoints are gated by environment config.
- Operability: /health endpoint, request-id middleware, structured logging, central exception handlers mapping domain errors to the CLAUDE.md error shape, gzip for responses, CORS allowlist from settings.
- Exercise payloads carry a schema_version field inside the JSON payload so content can evolve without a table migration.
- Multi-course and multi-language readiness comes from course_id on units and a language field on courses. Do NOT build multi-language features (out of scope per the assignment).

Frontend
- Next.js App Router with a persistent app shell layout (sidebar on desktop, bottom tab bar on mobile). Server Components only for static shells; data screens are Client Components using feature hooks.
- Three-layer API flow from CLAUDE.md for every operation, through the one shared API client with a typed error model (kind: http | network | contract).
- Server-state caching and invalidation (refresh "me" and "path" after a lesson completes): evaluate TanStack Query versus a small hand-written hook. Recommend one with a short decision record. CLAUDE.md requires justification for new dependencies and for state libraries, so justify it concretely.
- Lesson player is a pure reducer-based state machine, separate from presentation, with an exhaustive action table.
- Exercise rendering uses a registry keyed by exercise type, backed by a Zod discriminated union with an exhaustive check (TypeScript `never`) so adding a sixth exercise type is a compile-time-guided change.
- Performance: next/font for Nunito, route-level code splitting for the lesson route, CSS-first animation (no heavy animation library unless justified), prefers-reduced-motion respected, all design tokens in tailwind.config.ts.

# PATTERN POLICY (CLAUDE.md section 5 is binding)
Use only patterns that solve a real problem. The expected set:
- Dependency Injection (FastAPI Depends, one composition module)
- Repository (required)
- Service / use-case (required), one cohesive service per area
- Strategy: exercise answer checkers (five interchangeable algorithms behind a registry) and achievement rules (each rule is a small class with an is_earned check)
- Clock abstraction: Clock protocol, SystemClock, OffsetClock (dev simulation)
- Pure rule functions beside each service (regenerate_hearts, next_streak, xp_for_attempt) so core rules are unit-testable without a database
- State machine: attempt lifecycle (backend), lesson player reducer (frontend)
- Registry: exercise checkers (backend), exercise components (frontend)
- Unit of work: request-scoped session; services commit once at the end of a use case; repositories flush but never commit

For every pattern, give a table row: pattern | where used | problem it solves | why a simpler approach was not enough.
ALSO include a "Patterns considered and rejected" table, at minimum: Factory, Singleton, Adapter, generic base repository, CQRS, event bus/outbox, microservices, GraphQL, WebSockets. Give the reason for each, and where relevant the seam that would allow it later.

# DELIVERABLES
Create two files:

## 1. docs/ARCHITECTURE.md (HLD)
Sections:
1. Goals, non-goals, and assumed non-functional requirements (state assumed numbers, for example p95 latency targets and expected load, and mark them as assumptions)
2. System context and container overview
3. Backend component architecture (layers, modules, dependency direction)
4. Key runtime flows: start lesson, check answer, complete lesson (show the transaction boundary and what updates XP, daily_xp, streak, hearts, skill progress, achievements)
5. Data architecture: entity overview, read/write patterns, indexes, growth estimate per table
6. Performance design: what is implemented now, with the query budget per endpoint
7. Scalability design: bucket (a)/(b)/(c) table, then the Scaling Roadmap in stages: Stage 0 MVP; Stage 1 PostgreSQL; Stage 2 caching and Redis leaderboard; Stage 3 async work via queue and read replicas; Stage 4 real auth, multi-course, multi-language, CDN content. For each stage: trigger (what metric or need), change, modules touched, risk.
8. Deployment view: MVP deployment and future deployment
9. Security, reliability, and observability (seams, not new infra)
10. Decision records (short ADR list: context, decision, alternatives, consequences)
11. Proposed Amendments to CLAUDE.md or implementation_plan.md (may be empty)

Required diagrams (Mermaid, renderable on GitHub):
- C4-style system context and container diagram (solid boxes = MVP, dashed = future)
- Backend layered component diagram with allowed dependency arrows
- Sequence diagram: start lesson -> answer -> complete lesson
- ER diagram of the full schema
- State diagrams: attempt lifecycle, skill node state, frontend lesson reducer
- Deployment diagram: MVP versus future

## 2. docs/LLD.md
Sections:
1. Backend module and file map (every file, one-line responsibility), following CLAUDE.md section 3
2. Database specification: every table with columns, types, PK/FK, unique and check constraints, indexes, and the reason for each index
3. Pydantic schemas: the exercise payload discriminated union for all five types, request and response schemas per endpoint
4. Repository interfaces: method signatures with type hints per repository
5. Service specifications: for each service, method signatures, preconditions, steps, domain exceptions raised, transaction scope
6. Algorithms in pseudocode: hearts lazy regeneration, streak transitions, XP calculation (base plus perfect bonus), skill unlock and completion, answer normalization, each of the five checkers, weekly leaderboard window
7. Concurrency and idempotency analysis per write endpoint (what happens on double submit, retry, and parallel requests)
8. API contract table: method, path, auth, request schema, response schema, success status, error codes. Use the paths from CLAUDE.md section 6.
9. Error catalog: code | HTTP status | raised by | user-facing message
10. Frontend module map, Zod schemas, hook signatures, API function signatures, typed error shape
11. Lesson player: reducer state, action table, transition table, and component tree with props
12. Shared UI primitives and design token list
13. Test matrix: each business rule -> test layer -> test name
14. Traceability matrix: every pointer ID in implementation_plan.md (B1..R7) -> the LLD artifact that covers it. Flag any pointer with no coverage.
15. Interview talking points: 5 to 8 bullets per major area that I can use to explain the design

Required diagrams (Mermaid): class diagram for services, repositories, and strategies; class diagram for the frontend lesson module; sequence diagram of the check-answer call including the checker registry lookup.

# QUALITY BAR
- Every design element must be traceable to a feature or pointer ID in implementation_plan.md.
- Naming must match CLAUDE.md and the plan exactly (endpoints, tables, error codes, constants). No renaming.
- No speculative features. No placeholders such as "TBD". If something is genuinely open, list it in an Open Questions section with a recommended default.
- Prefer tables and diagrams over long prose. Keep each doc scannable.
- Tunable numbers (max hearts, regeneration interval, XP values, daily goal options, leaderboard week boundary) go in one constants table and are marked as assumptions.
- Explain trade-offs honestly, including what each decision costs.

# PROCESS
1. Run git status. Confirm the working tree is clean. Create branch docs/architecture-design from the latest main, per the Git workflow in CLAUDE.md and the plan. Do not discard anything.
2. Before writing the docs, post a short analysis: key assumptions, at most 3 blocking questions (only if truly blocking; otherwise state your assumption and proceed), and your proposed outline.
3. Write both documents.
4. Self-review against the checklist below and fix gaps.
5. Commit in one or two focused Conventional Commits (for example "docs: add high-level architecture design" and "docs: add low-level design"). Do NOT push, open a PR, or merge without my explicit authorization.
6. Finish with a summary: files created, the decisions you most want me to review, any proposed amendments, and checks you actually ran. Never claim something was verified if it was not.

# SELF-REVIEW CHECKLIST
- [ ] Both CLAUDE.md and implementation_plan.md were read and cited where relevant
- [ ] No design element contradicts CLAUDE.md; conflicts are only listed under Proposed Amendments
- [ ] Every scalability item is labeled (a), (b), or (c); no (c) item leaked into the MVP
- [ ] Three-layer backend and three-layer frontend flows are visible in the diagrams
- [ ] Server authority holds: correct answers never reach the client before submission
- [ ] Hearts regeneration is lazy and timestamp-based (no cron)
- [ ] All time logic goes through the Clock
- [ ] Completion is idempotent and answers are unique per attempt and exercise
- [ ] Query budget stated for each endpoint; no N+1
- [ ] Pattern table and rejected-pattern table both present
- [ ] Traceability matrix covers every pointer ID B1..R7
- [ ] All required diagrams present and valid Mermaid
- [ ] Constants and assumptions are in one table
````

---

## Prompt 2 — Implementation kickoff (use after you approve the docs)

````text
The design in docs/ARCHITECTURE.md and docs/LLD.md is approved. Treat CLAUDE.md, implementation_plan.md, and the two design docs as binding.

Implement ONLY Feature 1 (feature/backend-foundation) from implementation_plan.md.

Process:
1. Run git status and confirm the working tree is clean. Switch to main, update it, and create feature/backend-foundation from it.
2. State a short implementation plan mapped to pointers B1 through B6 and the three suggested commits.
3. Implement exactly the scope of Feature 1. Follow docs/LLD.md for file names, signatures, schema, and error shapes. Do not add anything outside the feature scope.
4. Run every available check (frontend lint, type check, build; backend ruff, mypy if configured, pytest, app startup). Report only checks that actually ran and their real results.
5. Review the git diff for secrets, local database files, and generated artifacts.
6. Make the three commits suggested in the plan, with Conventional Commit messages.
7. Do NOT push, open a PR, or merge without my authorization.
8. Report: branch name, commit hashes, files changed, checks run and results, acceptance criteria status (each item pass/fail), and any deviation from the LLD with a reason.

Then STOP and wait for my review before starting Feature 2.
````
