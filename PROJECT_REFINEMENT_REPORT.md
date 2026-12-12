# Project Refinement Report

## Executive summary

This refinement addressed several verified correctness, security, persistence, modularity, and documentation gaps identified in the project audit. The work adds server-side audio size/type/duration checks and request-body limits, persistent shared daily speech budgeting, persistent learner preferences, database invariants, production API URL validation, and focused regression tests. Speech orchestration and lesson completion UI were separated from larger modules, and the settings preferences panel was extracted without changing its layout.

The project is materially better verified, but it does **not** yet meet the aspirational 9/10 target in every category. Real authentication, a hosted demo, Docker/deployment verification, and automated browser end-to-end coverage remain absent. The public single-learner setup still allows visitors to mutate shared progress and can expose a paid speech integration to misuse.

No changes have been committed, pushed, merged, or deployed. Work remains on `feature/bonus-polish`.

## Changes completed

### Security and abuse resistance

- Added a server-side multipart body-size limit in `backend/app/core/middleware.py` and capped the route's audio read to the configured maximum plus one byte.
- Added audio signature/content-type validation and media-container duration parsing in `backend/app/services/audio_validation.py`. The 10-second limit is now enforced from parsed audio metadata, not just browser recording UI.
- Moved transcription eligibility, validation, budget reservation, and provider orchestration into `backend/app/services/speech_service.py`; `LessonService` retains attempt ownership and lesson-flow checks.
- Added a persisted daily speech usage table and quota setting. The service reserves per-attempt and shared daily usage before calling the external provider so a failed provider call cannot reset the counter.
- Kept Deepgram credentials backend-only and validated production CORS origins.
- Added production frontend API URL validation: production requires an explicit HTTPS URL and rejects loopback/missing configuration rather than silently defaulting to localhost.

These are mitigations, not authentication. All visitors still act as the same default learner, and the daily quota is shared among them.

### Persistence and correctness

- Added migration `81f63d90b27c` for learner preference columns, the shared speech quota table, and a partial unique index enforcing a single default learner.
- Persisted sound, animation, motivational-message, listening-exercise, timezone, and daily-goal preferences; connected relevant UI flows to those values.
- Verified and documented that direct practice refill is rejected in favor of completed practice sessions.
- Verified that daily XP/activity writes use SQLite upserts rather than separate read-then-insert first-day logic.
- Protected repeated practice completion and XP/heart rewards against duplicate completion.
- Added regression tests for audio validation, quotas, preference persistence, refill behavior, API URL validation, request-size limits, and lifecycle edge cases.

### Modularity and explainability

- Extracted speech-provider orchestration into `SpeechService`.
- Extracted completion UI into `LessonCompletionScreen`; its lesson reward label now says “XP Earned,” not “Total XP.”
- Extracted settings preferences into `SettingsPreferences`, leaving route/tab selection and the profile settings panel in the route component.
- Added this walkthrough to make the request flow, state ownership, trade-offs, and interview topics easier to explain.

## Verification performed

| Check | Result |
|---|---|
| Backend pytest | **39 passed**, 1 Starlette/AnyIO deprecation warning |
| Ruff lint | Passed |
| Ruff format check | Passed; 58 Python files already formatted |
| Mypy | Passed; 53 source files checked |
| Frontend Vitest | **18 passed** |
| TypeScript | Passed (`tsc --noEmit`) |
| ESLint | Passed with no warnings |
| Full frontend Prettier | Passed for all `src/**/*.{ts,tsx}` files |
| Frontend production build | Passed; all 16 routes generated |
| Alembic head | Confirmed as `81f63d90b27c` |
| Python syntax | `compileall` passed |
| Migration probe | A prior isolated temporary-database probe reached `81f63d90b27c` and its schema assertions succeeded, but its wrapper command returned exit status 1; therefore this is not counted as a clean migration-check command |
| Hosted deployment / Docker | Not run; Docker Engine is unavailable and hosted deployment is not authorized |

No existing learner database was migrated or modified during validation. No live Deepgram request was made during the final verification run.

## Remaining issues and risks

### High — Shared learner is not authenticated

**Evidence:** The API resolves one default learner through `backend/app/core/dependencies.py`; the README describes the deployment as a shared demo.  
**Impact:** Anyone who can reach the API can alter the same learner's progress, preferences, speech budget, and rewards. CORS does not protect the API from non-browser clients.  
**Recommended next step:** Keep the deployment private or disable write endpoints and paid speech until there is an explicit access-control design. Authentication is outside the assignment's simplified scope, so do not add it casually.

### High — Hosted deployment remains unverified

**Evidence:** README deployment instructions are still guidance; Docker Engine and hosted persistence/CORS checks have not run.  
**Impact:** A successful local build does not prove that the container, mounted SQLite volume, production origins, or frontend-to-backend configuration work in hosting.  
**Recommended next step:** Build the container in CI, deploy to a staging service with a persistent volume, then verify health, CORS allow/deny behavior, migration startup, and data retention across restart before publishing a demo.

### Medium — Browser end-to-end coverage is missing

**Evidence:** The checked frontend suite contains Vitest unit tests; there is no automated browser suite covering a complete learner journey.  
**Impact:** Cross-layer regressions in attempt start, answer submission, browser refresh, settings persistence, or completion can evade unit tests. Emulated-browser checks described in `implementation_plan.md` are manual verification, not repeatable CI coverage.  
**Recommended next step:** Add a small Playwright suite for one lesson through completion, refresh/resume, and a persisted settings change against a disposable migrated database.

### Medium — Some feature modules remain large

**Evidence:** `LessonPlayer` still coordinates many lesson modes and UI interactions; `RightRail` and several route files remain relatively broad.  
**Impact:** Review and interview explanation remain harder than for a smaller core lesson flow. The recent extractions reduce, but do not eliminate, this concern.  
**Recommended next step:** Extract only clear boundaries (mode orchestration, feedback/review UI, or right-rail sections) and add tests before changing behavior. Avoid splitting files merely to reduce line counts.

### Low — Dependency deprecation warning

**Evidence:** Backend pytest reports Starlette's deprecated AnyIO `BlockingPortal` alias.  
**Impact:** No current test failure, but a future dependency update may require compatibility work.  
**Recommended next step:** Track upstream compatibility and resolve through a tested dependency update rather than a local suppression.

## Evaluation scorecard

Scores are current engineering estimates based on source inspection and the checks listed above; they are not an external evaluator's result. The target column reflects the aspirational goals supplied earlier.

| Category | Prior audit | Current estimate | Target | Evidence / remaining gap |
|---|---:|---:|---:|---|
| Assignment compliance | 7 | 7 | — | Core learner flows exist; hosted demo remains pending. |
| Functional correctness | 6 | 8 | 9 | 39 backend tests and 18 frontend tests pass; no automated full browser journey. |
| Code quality | 6 | 8 | 9 | Typed schemas, error normalization, and repository-wide formatting checks are stronger. |
| Code modularity | 5 | 7 | 9 | Speech, completion screen, and settings panel are separated; larger lesson/UI modules remain. |
| Code understanding | 5 | 7 | 9 | Clearer boundaries and walkthrough; shared learner and multi-mode orchestration still require careful explanation. |
| Architecture | 7 | 8 | 9 | Router/service/repository boundaries and Alembic migrations are in place; deployment behavior remains unverified. |
| Database design | 6 | 8 | 9 | Added preference/quota persistence and default-learner uniqueness; migration verification should be rerun with a clean command in CI. |
| Security | 4 | 6 | 8 | Added body/audio validation, quotas, production URL/CORS checks; no authentication and shared demo state remain. |
| Performance | 7 | 7 | — | Current assignment-sized SQLite workload is suitable; no load or concurrency benchmark was run. |
| UI/UX consistency | 6 | 7 | — | Existing responsive/browser checks are documented; no fresh visual comparison or assistive-technology sweep was done in this phase. |
| Testing | 6 | 8 | 9 | 57 unit/API tests pass; no automated end-to-end browser tests. |
| Deployment readiness | 4 | 5 | 9 | Configuration and container guidance exist; Docker and hosted persistent-volume checks remain outstanding. |

## Prioritized next steps

1. **Control public access:** Decide whether this remains a private demo. If public, define a minimal authentication/authorization boundary and per-client speech limits before enabling the paid provider.
2. **Prove deployment:** Build and run the container with a persistent SQLite volume; verify migrations, production CORS, API URL, health, and restart persistence in staging.
3. **Automate the learner journey:** Add browser tests for complete lesson, wrong-answer heart loss, refresh/resume, preference persistence, and completion rewards.
4. **Continue modularization cautiously:** Refactor the largest UI modules only around stable behavior boundaries, with focused tests and reviewable diffs.
5. **Resolve the warning when dependencies permit:** Update compatible Starlette/AnyIO versions and rerun the backend suite.

## Delivery state

- Branch: `feature/bonus-polish`
- Commit: none created
- Push / merge: not performed
- Deployment: not performed
- Existing user databases: left untouched
