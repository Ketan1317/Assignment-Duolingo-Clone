# Duolingo full-stack assignment review

**Repository score — 8.3 / 10. Shortlist for a technical interview.** The submission implements the mandatory learning loop and has automated evidence for its most important state transitions. The live demo is the main outstanding submission requirement. Ask the candidate to demonstrate the hosted app and explain the transaction that awards XP and unlocks the next lesson.

**Review scope.** The rubric comes from the [assignment brief](Assignment%20Duolingo%20Clone.docx). This audit covers local commit `6b1d689` and the uncommitted cleanup on `codex/fix-streaming-webm-duration`. It evaluates the repository evidence. The candidate’s ability to explain the code, public repository visibility, and live hosting remain unverified.

## Scorecard

| Area | Awarded | Available | Evidence and deductions |
| --- | ---: | ---: | --- |
| Core functionality | 2.35 | 2.50 | Learning path, five required exercise types, feedback, hearts, XP, unlocks, profile and seeded progress are present. Tests cover the core loop and several failure cases. A full browser walkthrough was outside this audit. |
| UI and UX | 1.15 | 1.50 | The source implements the zigzag path, crowns, progress visuals, tactile controls, feedback, mascot artwork and celebrations. Exact visual parity and keyboard/mobile behavior need a live demonstration. |
| Database design | 1.25 | 1.50 | Relational models, constraints, SQLite foreign keys and WAL, Alembic upgrades, and seeded data support persistence. The shared default learner fits the brief. The single-worker SQLite setup limits scaling and write concurrency. |
| Backend/API architecture | 1.25 | 1.50 | Routers delegate, schemas define contracts, repositories encapsulate persistence, and services own XP, validation and unlock rules. A long completion method makes changes to coupled reward rules harder to review. |
| Code quality, modularity and tests | 1.05 | 1.25 | Typed frontend API client, Zod validation, exercise components, reducer, checker strategies and isolated backend tests show deliberate boundaries. Frontend automation concentrates on units and contracts. |
| Git history and engineering practice | 0.70 | 1.00 | Feature branches, targeted fixes, migration work and tests are visible. Several broad commit subjects and combined changes make some decisions harder to trace. |
| Submission evidence | 0.55 | 0.75 | The README covers setup, schema, architecture and API. CI and deployment instructions exist. The audited README lacks a working hosted demo link, and the documented GitHub URL could not be verified during the audit. |
| **Total** | **8.30** | **10.00** | **Shortlist for interview** |

## Requirement trace

| Assignment requirement | Repository evidence |
| --- | --- |
| Learning path, progression, crowns and stats | [Path service](backend/app/services/path_service.py), [lesson nodes](frontend/src/components/path/LessonNode.tsx), [top stats](frontend/src/components/layout/TopStatsBar.tsx). Lifecycle tests cover locked lessons, chapter unlocks and jump behavior. |
| Five exercise types and lesson feedback | [Exercise components](frontend/src/components/lesson/exercises), [lesson reducer](frontend/src/features/lesson/lessonReducer.ts), [lesson service](backend/app/services/lesson_service.py). The backend validates answers, tracks solved exercises and controls completion. |
| XP, hearts, streaks, leaderboard and daily goal | [Gamification service](backend/app/services/gamification_service.py), [lesson lifecycle tests](backend/tests/test_lesson_lifecycle.py), [gamification tests](backend/tests/test_gamification.py). Coverage includes wrong answers, zero hearts, regeneration, streak gaps and repeat completion. |
| Seeded content and persistent profile | [Seed data](backend/app/seed.py), [profile page](frontend/src/app/(main)/profile/page.tsx), [migration tests](backend/tests/test_migrations.py). Tests exercise a fresh migration, repeated seeding and an upgrade that preserves existing records. |
| Optional and mocked features | The submitted code includes listening practice, achievements, timed and Legendary practice, themes, and a Deepgram adapter. The assignment permits one language, shared demo authentication, and placeholders for purchases and social features. |
| Submission | [README](README.md), [deployment runbook](docs/DEPLOYMENT.md), [CI](.github/workflows/ci.yml), [backend release workflow](.github/workflows/backend-deploy.yml). These establish setup and deployment intent. A reviewer still needs a working hosted URL. |

## Code and history findings

1. **Server-authoritative completion is a strength.** The lesson service checks that every required exercise is solved. It conditionally transitions an active attempt before awarding rewards, and repeated completion is covered by tests. Have the candidate explain what happens if two completion requests arrive together. [Lesson service](backend/app/services/lesson_service.py#L456)
2. **The main workflows have understandable boundaries.** The frontend API client validates outgoing inputs and incoming payloads, and the lesson reducer models state changes separately from exercise rendering. The backend uses dependency injection for clock and repository access. [API client](frontend/src/lib/api-client.ts) · [Lesson reducer](frontend/src/features/lesson/lessonReducer.ts) · [Backend dependencies](backend/app/core/dependencies.py)
3. **Two methods merit closer review.** A local AST count puts `complete_lesson` at 161 source lines and `seed_database` at 212. Their breadth raises review cost, especially when changing reward ordering or idempotent seeding. The counts are navigation signals, not a complexity score. [Lesson service](backend/app/services/lesson_service.py#L456) · [Seeder](backend/app/seed.py#L1119)
4. **Hosted behavior needs evidence.** CI and AWS deployment are implemented, but the current README provides only a source link. The shared seeded learner also means public visitors share progress, which is allowed by the brief and relevant when evaluating a live demo. [README](README.md) · [Learner dependency](backend/app/core/dependencies.py#L60)
5. **History shows concrete fixes and some coarse milestones.** HEAD has 92 reachable commits, including 33 merges, across two recorded calendar dates. The locally recorded `origin/main` is three commits behind HEAD. `9d90e07` separates backend layers, `15a0720` adds focused backend tests, `44c0c78` integrates speaking with migrations and tests, and `11d8a88` fixes cross-platform WebM behavior. Subjects such as `1e7fe8f` (“Production Build”) and `1e62dbb` (“Ready for production build”) give reviewers less detail. The uncommitted cleanup is outside that history.
6. **Originality and understanding require separate evidence.** The brief permits AI assistance and prohibits copying existing repositories. Commit cadence, naming patterns, and modular structure cannot establish who authored the code. This was a local review, without a corpus-wide similarity scan. The README identifies Duolingo branding, and the audited tree has no root LICENSE. Confirm rights to redistribute supplied visual assets before adding a repository-wide license. [Assignment brief](Assignment%20Duolingo%20Clone.docx) · [README](README.md)

## Local verification

- **Backend:** 65 pytest cases passed, including FFmpeg-based audio tests and SQLite migration tests. Ruff lint, Ruff formatting, and Mypy passed.
- **Frontend:** 20 Vitest cases passed. ESLint, Prettier, TypeScript, and the Next.js production build passed.
- **Git:** `git diff --check` passed. A path-history query found no entries for `backend/.env`, `frontend/.env.local`, or `frontend/.next` in locally available refs. This check did not scan historical contents for secrets.
- **Verification limits:** No live Deepgram call, production deployment, browser comparison against Duolingo, or candidate interview took place during this review.

## Interview questions

- Trace Start, answer checking, and completion from the frontend through FastAPI to SQLite. Show how the next lesson unlocks and how duplicate XP is prevented.
- Explain how the app measures a streaming WebM recording without duration metadata and why corrupted or over-limit clips are rejected before calling Deepgram.
- Demonstrate a complete lesson on the hosted app, reload to show saved progress, and explain how EC2 backups and rollback protect SQLite during a migration.
