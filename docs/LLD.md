# Low-Level Design (LLD) — Duolingo Web App Clone

**Sources of Truth:** [`CLAUDE.md`](../CLAUDE.md), [`implementation_plan.md`](../implementation_plan.md), and [`docs/ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## 1. Backend Module and File Map

| File Path | Responsibility |
|---|---|
| `backend/app/main.py` | FastAPI app factory, lifespan, CORS, GZip, Request-ID middleware, exception handlers, router mounting |
| `backend/app/core/config.py` | Immutable Pydantic `Settings` (`DATABASE_URL`, `ENVIRONMENT`, `CORS_ORIGINS`, `AUTO_SEED`) |
| `backend/app/core/constants.py` | Tunable gameplay constants (`MAX_HEARTS`, `HEART_REGEN_MINUTES`, `REFILL_GEM_COST`, XP rules, daily goals) |
| `backend/app/core/clock.py` | `Clock` protocol, `SystemClock`, and `OffsetClock` (`shift_days` for dev streak simulation) |
| `backend/app/core/errors.py` | Domain exceptions (`AppError` subclasses) + FastAPI handlers returning `{ "error": { "code", "message" } }` |
| `backend/app/core/database.py` | SQLAlchemy 2.0 engine, SQLite pragmas (`FK=ON`, `WAL`, `busy_timeout=5000`), `SessionLocal`, `Base` |
| `backend/app/core/dependencies.py` | Single FastAPI DI wiring (`get_db`, `get_clock`, `get_current_learner`, repositories, services) |
| `backend/app/models/*.py` | SQLAlchemy ORM models (`course.py`, `user.py`, `session.py`, `gamification.py`) |
| `backend/app/schemas/*.py` | Pydantic validation DTOs (`common.py`, `user.py`, `path.py`, `lesson.py` discriminated unions, `gamification.py`) |
| `backend/app/repositories/user_repo.py` | `UserRepository`: learner lookup, progress upsert, unlocked lesson progression queries |
| `backend/app/repositories/course_repo.py` | `CourseRepository`: eager-loaded course tree, lesson + exercise + option queries |
| `backend/app/repositories/attempt_repo.py` | `AttemptRepository`: session lifecycle (`in_progress` conditional update), idempotent `ExerciseAttempt` writes |
| `backend/app/repositories/gamification_repo.py` | `GamificationRepository`: `DailyActivity` upsert, `XpTransaction` insert, `Achievement` + `UserAchievement` persistence |
| `backend/app/repositories/leaderboard_repo.py` | `LeaderboardRepository`: bounded weekly XP ranking query over `daily_activity` + `users` |
| `backend/app/services/exercise_checkers/normalize.py` | Single shared `normalize_text`, `strip_accents`, and `levenshtein_distance` helpers |
| `backend/app/services/exercise_checkers/base.py` | `ExerciseChecker` Protocol & `ValidationResult` dataclass |
| `backend/app/services/exercise_checkers/{type}.py` | Five isolated checker strategies (`multiple_choice`, `word_bank`, `match_pairs`, `fill_in_blank`, `type_answer`) |
| `backend/app/services/exercise_checkers/registry.py` | `CHECKER_REGISTRY` mapping `exercise_type -> ExerciseChecker` |
| `backend/app/services/hearts_service.py` | `HeartsService` + pure `regenerate_hearts_pure` function + `refill_hearts` |
| `backend/app/services/streak_service.py` | `StreakService` + pure `next_streak_state` transition function driven by `Clock` |
| `backend/app/services/achievement_rules.py` | Achievement strategy rules (`is_earned(stats)`) |
| `backend/app/services/achievement_service.py` | Evaluates rules via repository and unlocks badges idempotently |
| `backend/app/services/gamification_service.py` | Composes `HeartsService`, `StreakService`, `AchievementService`, `UserSummary`, and `ProfileResponse` |
| `backend/app/services/path_service.py` | `PathService`: computes unit/skill/lesson states (`locked`, `available`, `completed`) & crown progress |
| `backend/app/services/lesson_service.py` | `LessonService`: start, resume, answer checking, heart penalty, atomic completion, XP rewards |
| `backend/app/services/leaderboard_service.py` | `LeaderboardService`: weekly cohort rank & promotion/demotion zones |
| `backend/app/routers/{health,me,path,lesson,gamification}.py` | Thin FastAPI routers delegating purely to injected services |
| `backend/app/seed.py` | Deterministic, idempotent seed script validating exercises via Pydantic discriminated union |

---

## 2. Database Specification

| Table | Key Columns & Types | Constraints & Indexes | Index Rationale |
|---|---|---|---|
| `courses` | `id` INT PK, `code` STR(16), `title` STR(80), `source_language` STR(40), `target_language` STR(40), `flag_code` STR(16) | `uq(code)` | Course lookup by slug; future multi-course seam |
| `units` | `id` INT PK, `course_id` FK->`courses.id`, `order_index` INT, `title`, `subtitle`, `theme_color`, `shadow_color` | `uq(course_id, order_index)` | Deterministic ordered tree rendering |
| `skills` | `id` INT PK, `unit_id` FK->`units.id`, `order_index` INT, `title`, `icon_name`, `guidebook_tip` | `uq(unit_id, order_index)` | Deterministic skill sequence per unit |
| `lessons` | `id` INT PK, `skill_id` FK->`skills.id`, `order_index` INT, `global_order` INT, `title`, `lesson_type`, `xp_reward` | `uq(skill_id, order_index)`, `uq(global_order)`, `ck_lesson_type` | `global_order` gives `O(1)` sequential unlock lookup |
| `exercises` | `id` INT PK, `lesson_id` FK->`lessons.id`, `order_index` INT, `exercise_type`, `prompt_instruction`, `prompt_text`, `prompt_audio_text`, `hint_text`, `accepted_answers_json`, `explanation` | `uq(lesson_id, order_index)`, `ck_exercise_type` | Ordered exercise loading per lesson |
| `exercise_options` | `id` INT PK, `exercise_id` FK->`exercises.id`, `order_index` INT, `text`, `is_correct` BOOL, `side`, `match_pair_key`, `icon_hint` | `idx_option_exercise` | Fast option eager-load without leaking `is_correct` |
| `users` | `id` INT PK, `username`, `display_name`, `avatar_color`, `is_default_learner`, `active_course_id`, `total_xp`, `weekly_xp`, `daily_xp_goal`, `current_streak`, `longest_streak`, `last_activity_date`, `hearts`, `max_hearts`, `last_heart_lost_at`, `gems`, `league_name`, `timezone`, `sound_enabled` | `ck_user_total_xp >= 0`, `ck_user_hearts (0..5)`, `ck_user_daily_goal IN (10,20,30,50)`, `idx_users_weekly_xp` | Fast leaderboard tie-breaker ordering |
| `user_lesson_progress` | `id` INT PK, `user_id` FK, `lesson_id` FK, `status`, `attempts_count`, `best_accuracy`, `crown_level`, `completed_at` | `uq(user_id, lesson_id)`, `idx_ulp_user_status`, `ck_ulp_status` | Fast `/course/path` & `/profile` completed count |
| `lesson_sessions` | `id` STR(36) PK, `user_id` FK, `lesson_id` FK, `status`, `is_practice_mode`, `xp_awarded`, `perfect_bonus_awarded`, `correct_count`, `incorrect_count`, `exercise_ids_json`, `started_at`, `completed_at` | `idx_sessions_user_status`, `ck_session_status` | Resume lookup & conditional `in_progress` guard |
| `exercise_attempts` | `id` INT PK, `session_id` FK, `exercise_id` FK, `attempt_number`, `submitted_answer_json`, `is_correct`, `heart_deducted`, `feedback_message`, `correct_display`, `idempotency_key`, `created_at` | `uq(session_id, idempotency_key)`, `idx_attempt_session_ex` | Double-submit idempotency & analytics |
| `daily_activity` | `id` INT PK, `user_id` FK, `activity_date` DATE, `xp_earned` INT, `lessons_completed` INT, `best_accuracy` INT, `goal_met` BOOL | `uq(user_id, activity_date)`, `idx_daily_activity_date` | Rolling 7-day leaderboard & daily goal lookup |
| `xp_transactions` | `id` INT PK, `user_id` FK, `session_id` FK, `amount` INT, `source` STR(32), `created_at` | `uq(session_id, source)` | Guarantees zero duplicate session XP grants |
| `achievements` | `id` INT PK, `code`, `title`, `description`, `category`, `target_value`, `badge_color` | `uq(code)` | Stable badge code matching strategy rules |
| `user_achievements` | `id` INT PK, `user_id` FK, `achievement_id` FK, `progress_value`, `unlocked_at` | `uq(user_id, achievement_id)` | Idempotent unlock persistence |
| `system_clock_state` | `id` INT PK (`=1`), `offset_days` INT | `ck_single_clock_row (id = 1)` | Stateless simulated clock offset for dev streak tests |

---

## 3. Pydantic Schemas & Discriminated Unions

### Error Envelope
```python
class ErrorDetail(BaseModel):
    code: str
    message: str

class ErrorEnvelope(BaseModel):
    error: ErrorDetail
```

### Answer & Exercise Discriminated Unions (`schema_version: Literal[1] = 1`)
- `MultipleChoiceAnswerPayload(type: Literal["multiple_choice"], option_id: int)`
- `FillInBlankAnswerPayload(type: Literal["fill_in_blank"], option_id: int)`
- `WordBankAnswerPayload(type: Literal["word_bank"], option_ids: list[int])`
- `MatchPairsAnswerPayload(type: Literal["match_pairs"], pairs: list[MatchPairItem])`
- `TypeAnswerPayload(type: Literal["type_answer"], text: str)`
- `AnswerPayloadUnion = Annotated[MultipleChoiceAnswerPayload | FillInBlankAnswerPayload | WordBankAnswerPayload | MatchPairsAnswerPayload | TypeAnswerPayload, Field(discriminator="type")]`
- Seed validation union `SeedExercisePayload` validates all 5 exercise shapes + `schema_version` before inserting into `exercises`.

---

## 4. Class Diagram — Services, Repositories & Checker Strategy

```mermaid
classDiagram
    class LessonRouter {
        +start_attempt(lesson_id)
        +submit_answer(attempt_id, req)
        +complete_attempt(attempt_id)
    }
    class LessonService {
        -attempt_repo: AttemptRepository
        -course_repo: CourseRepository
        -user_repo: UserRepository
        -gamification: GamificationService
        -checkers: dict~str, ExerciseChecker~
        +start_lesson(user, lesson_id)
        +submit_answer(user, attempt_id, req)
        +complete_lesson(user, attempt_id)
    }
    class ExerciseChecker {
        <<protocol>>
        +check(exercise, payload) ValidationResult
    }
    class MultipleChoiceChecker
    class WordBankChecker
    class MatchPairsChecker
    class FillInBlankChecker
    class TypeAnswerChecker

    class AttemptRepository {
        +get_by_id_for_user(attempt_id, user_id)
        +mark_completed_if_active(attempt_id, xp, perfect)
        +get_by_idempotency(attempt_id, key)
        +add_answer_attempt(attempt)
    }
    class CourseRepository {
        +get_course_tree(course_id)
        +get_lesson_with_exercises(lesson_id)
    }

    LessonRouter --> LessonService
    LessonService --> AttemptRepository
    LessonService --> CourseRepository
    LessonService --> ExerciseChecker
    ExerciseChecker <|.. MultipleChoiceChecker
    ExerciseChecker <|.. WordBankChecker
    ExerciseChecker <|.. MatchPairsChecker
    ExerciseChecker <|.. FillInBlankChecker
    ExerciseChecker <|.. TypeAnswerChecker
```

---

## 5. Service Specifications & Transaction Scope

| Service | Public Methods | Preconditions & Exceptions | Transaction Scope |
|---|---|---|---|
| `PathService` | `get_learning_path(user)` | Course missing -> `NotFoundError` (`NOT_FOUND`) | Read-only (no mutation) |
| `LessonService` | `start_lesson(user, lesson_id)`, `start_practice(user, timed)`, `resume_attempt(user, attempt_id)`, `submit_answer(user, attempt_id, req)`, `complete_lesson(user, attempt_id, timed)` | Locked -> `LessonLockedError` (`403`); Hearts==0 -> `OutOfHeartsError` (`409`); Inactive session -> `AttemptNotActiveError` (`409`); Missing -> `NotFoundError` (`404`) | Commits once at end of `start`, `answer`, and `complete`; rolls back on error |
| `HeartsService` | `regenerate_if_due(user)`, `deduct_heart(user)`, `refill_with_gems(user)`, `restore_on_practice(user)` | Insufficient gems -> `InsufficientGemsError` (`409`) | Participates in caller UoW or commits standalone `refill` |
| `StreakService` | `apply_completion(user, activity_date)` | Valid user + date from `Clock` | Flush inside `complete_lesson` UoW |
| `GamificationService` | `build_user_summary(user)`, `update_settings(user, req)`, `record_completion_rewards(...)` | Valid user | Commits once after regenerating lazy hearts or updating settings |
| `LeaderboardService` | `get_leaderboard(user, limit, offset)` | `1 <= limit <= 100`, `offset >= 0` | Read-only |
| `AchievementService` | `evaluate_and_unlock(user, perfect_lesson)`, `list_user_achievements(user)` | Valid user | Flush inside `complete_lesson` UoW |

---

## 6. Core Algorithms (Pseudocode)

### 6.1 Lazy Heart Regeneration (`regenerate_hearts_pure`)
```text
if hearts >= max_hearts: return (max_hearts, None)
if last_heart_lost_at is None: return (hearts, now + interval)
gained = floor((now - last_heart_lost_at) / interval)
new_hearts = min(max_hearts, hearts + gained)
if new_hearts >= max_hearts: return (max_hearts, None)
new_anchor = last_heart_lost_at + gained * interval
return (new_hearts, new_anchor)
```

### 6.2 Streak Transition (`next_streak_state`)
```text
if last_activity_date == today: return (current_streak, longest_streak, incremented=False)
if last_activity_date == today - 1 day: new_streak = current_streak + 1
else: new_streak = 1
return (new_streak, max(longest_streak, new_streak), incremented=True)
```

### 6.3 XP Calculation (`xp_for_attempt`)
```text
base = PRACTICE_XP (10) if is_practice_mode else lesson.xp_reward (15)
if timed: base += TIMED_PRACTICE_BONUS_XP (10)
perfect_bonus = PERFECT_LESSON_BONUS_XP (5) if incorrect_count == 0 else 0
return base, perfect_bonus
```

### 6.4 Normalization & Checkers
- `normalize_text(s)`: NFC normalize -> strip -> lower -> remove `[.,!?¡¿'\"“”]` -> collapse spaces.
- `TypeAnswerChecker`: exact normalized match OR accent-stripped match (`is_correct=True` with optional accent hint) OR Levenshtein distance `<= 1` when string length `>= 5` (typo tolerance).
- `WordBankChecker`: reject duplicate `option_ids`; map IDs to text tokens, join with space, compare `normalize_text` against accepted variants.
- `MultipleChoiceChecker` / `FillInBlankChecker`: `option_id` must belong to exercise; `option.is_correct` decides correctness.
- `MatchPairsChecker`: count matches total left items; each `(left_id, right_id)` valid, no duplicates, `left.match_pair_key == right.match_pair_key`.

---

## 7. Concurrency, Idempotency & Query Safety
- **Double answer click:** Client generates a stable `idempotency_key` per attempt of an exercise (`exercise_id + retryCount + uuid`). DB enforces `UNIQUE(session_id, idempotency_key)`. Retries return the recorded `ExerciseAttempt` immediately without re-deducting hearts.
- **Concurrent lesson completion:** `AttemptRepository.mark_completed_if_active()` runs `UPDATE lesson_sessions SET status='completed', ... WHERE id = :id AND status = 'in_progress'`. Only the single request whose `rowcount == 1` proceeds to grant `XpTransaction` (further backed by `UNIQUE(session_id, source)`). Subsequent calls return the already-recorded completion summary or `ATTEMPT_NOT_ACTIVE` cleanly without double XP.

---

## 8. API Contract Table

| Method | Path | Request Schema | Response Schema | Success | Error Codes |
|---|---|---|---|---|---|
| `GET` | `/health` | `—` | `HealthResponse` | `200` | `503` DB down |
| `GET` | `/api/me` | `—` | `UserSummary` | `200` | `404 NOT_FOUND` |
| `PATCH` | `/api/me/settings` | `UserSettingsUpdate` | `UserSummary` | `200` | `422` Validation |
| `GET` | `/api/course/path` | `—` | `LearningPathResponse` | `200` | `404 NOT_FOUND` |
| `POST` | `/api/lessons/{id}/attempts` | `—` | `LessonStartResponse` | `200` | `403 LESSON_LOCKED`, `404 NOT_FOUND`, `409 OUT_OF_HEARTS` |
| `POST` | `/api/practice/attempts` | Query `timed: bool` | `LessonStartResponse` | `200` | `404 NOT_FOUND` |
| `GET` | `/api/attempts/{id}` | `—` | `SessionResumeResponse` | `200` | `404 NOT_FOUND` |
| `POST` | `/api/attempts/{id}/answers` | `AnswerRequest` | `AnswerResponse` | `200` | `404 NOT_FOUND`, `409 ATTEMPT_NOT_ACTIVE`, `422` |
| `POST` | `/api/attempts/{id}/complete` | Query `timed: bool` | `CompleteLessonResponse` | `200` | `404 NOT_FOUND`, `409 ATTEMPT_NOT_ACTIVE` |
| `POST` | `/api/hearts/refill` | `HeartRefillRequest` | `HeartRefillResponse` | `200` | `409 INSUFFICIENT_GEMS` |
| `GET` | `/api/leaderboard` | Query `limit, offset` | `LeaderboardResponse` | `200` | `422` Pagination bounds |
| `GET` | `/api/profile` | `—` | `ProfileResponse` | `200` | `404 NOT_FOUND` |
| `POST` | `/api/dev/clock` | `DevClockShiftRequest` | `UserSummary` | `200` | `403 DEV_ONLY_DISABLED` |

---

## 9. Error Catalog

| Code | HTTP | Raised By | User-Facing Message |
|---|---|---|---|
| `OUT_OF_HEARTS` | `409` | `LessonService` | `You have no hearts left. Practice or refill in the shop to continue!` |
| `LESSON_LOCKED` | `403` | `LessonService` | `This lesson is locked. Complete previous lessons first.` |
| `LESSON_ALREADY_COMPLETED` | `409` | `LessonService` | `This lesson attempt is already completed.` |
| `ATTEMPT_NOT_ACTIVE` | `409` | `LessonService` | `This lesson attempt is no longer active.` |
| `INSUFFICIENT_GEMS` | `409` | `HeartsService` | `Not enough gems to refill hearts.` |
| `NOT_FOUND` | `404` | Services / Repos | `Requested resource was not found.` |
| `VALIDATION_ERROR` | `422` | Pydantic / Checkers | Specific field or answer format error message |
| `DEV_ONLY_DISABLED` | `403` | Dev clock router | `Dev clock endpoint is disabled in production.` |

---

## 10. Frontend Module Map & Three-Layer Client

### Module Diagram — Frontend Lesson Player & Three-Layer Flow

```mermaid
classDiagram
    class LessonPlayer {
        -state: LessonState
        -dispatch: Dispatch~LessonAction~
        +render()
    }
    class lessonReducer {
        <<pure function>>
        +reduce(state, action) LessonState
    }
    class ExerciseRegistry {
        +renderExercise(exercise, value, onChange, disabled)
        -assertNever(x: never)
    }
    class LessonApi {
        +startAttempt(lessonId)
        +submitAnswer(attemptId, payload)
        +completeAttempt(attemptId, timed)
    }
    class ApiClient {
        +request~TIn, TOut~(config) Promise~TOut~
        -normalizeError(err) NormalizedApiError
    }

    LessonPlayer --> lessonReducer
    LessonPlayer --> ExerciseRegistry
    LessonPlayer --> LessonApi
    LessonApi --> ApiClient
```

### Sequence — Check Answer & Checker Registry

```mermaid
sequenceDiagram
    actor User
    participant Player as "LessonPlayer"
    participant Hook as "useSubmitAnswer"
    participant Api as "lesson/api.ts (Zod)"
    participant Client as "api-client.ts"
    participant Check as "CHECKER_REGISTRY[type]"

    User->>Player: Press Check / Enter
    Player->>Player: dispatch(SUBMIT_START)
    Player->>Hook: mutate({ attemptId, exerciseId, answer })
    Hook->>Api: validate AnswerRequestSchema
    Api->>Client: POST /api/attempts/{id}/answers
    Client->>Check: Backend delegates to strategy checker
    Check-->>Client: 200 AnswerResponse JSON
    Client-->>Api: Validate AnswerResponseSchema
    Api-->>Player: dispatch(SUBMIT_SUCCESS, response)
```

### Directory Structure
- `frontend/src/lib/api-error.ts`: `NormalizedApiError` (`kind: "http" | "network" | "contract"`, `code`, `message`, `status`)
- `frontend/src/lib/api-client.ts`: Single `apiRequest` helper enforcing Input Zod -> `fetch` -> Output Zod -> normalized error
- `frontend/src/features/path/`: `schemas.ts`, `types.ts`, `api.ts`, `hooks.ts`
- `frontend/src/features/lesson/`: `schemas.ts`, `types.ts`, `api.ts`, `hooks.ts`, `lessonReducer.ts`, `components/`
- `frontend/src/features/gamification/`: `schemas.ts`, `types.ts`, `api.ts`, `hooks.ts`
- `frontend/src/features/leaderboard/`: `schemas.ts`, `types.ts`, `api.ts`, `hooks.ts`
- `frontend/src/features/profile/`: `schemas.ts`, `types.ts`, `api.ts`, `hooks.ts`
- `frontend/src/components/ui/`: `Button.tsx` (`DuoButton` alias), `ProgressBar.tsx`, `ProgressRing.tsx`, `Modal.tsx`, `Toast.tsx`

---

## 11. Tunable Constants & Assumptions

All gameplay constants live in `backend/app/core/constants.py` *(marked as assignment assumptions)*:

| Constant | Default | Purpose |
|---|---|---|
| `MAX_HEARTS` | `5` | Maximum learner hearts |
| `HEART_REGEN_MINUTES` | `30` | Minutes per lazy +1 heart regeneration |
| `REFILL_GEM_COST` | `50` | Gems spent to refill hearts to max |
| `PRACTICE_LESSON_XP` | `10` | Base XP for practice review runs |
| `TIMED_PRACTICE_BONUS_XP` | `10` | Extra XP for timed sprint completions |
| `PERFECT_LESSON_BONUS_XP` | `5` | Bonus XP when `incorrect_count == 0` |
| `DAILY_GOAL_OPTIONS` | `(10, 20, 30, 50)` | Valid learner daily XP goals |
| `LEADERBOARD_DEFAULT_LIMIT` | `25` | Default/max (`100`) leaderboard page size |
| `PROMOTION_ZONE_TOP_N` | `5` | Top weekly rank highlighted as promotion zone |
| `DEMOTION_ZONE_BOTTOM_N` | `2` | Bottom weekly rank highlighted as danger zone |

---

## 12. Pattern Policy & Rejected Patterns

### Patterns Used (Justified)

| Pattern | Where Used | Problem Solved | Why Simpler Wasn't Enough |
|---|---|---|---|
| **Dependency Injection** | `core/dependencies.py` | Wires DB session, `Clock`, repos, services cleanly | Allows swapping `Clock` & SQLite in tests without globals |
| **Repository** | `app/repositories/*.py` | Isolates SQLAlchemy queries & eager loading | Stops ORM queries from leaking into services/routers |
| **Service / Use-Case** | `app/services/*.py` | Holds business invariants & UoW transactions | Prevents bloated routers or scattered domain checks |
| **Strategy + Registry** | `exercise_checkers/`, `achievement_rules.py`, `ExerciseRegistry` | 5 exercise validation rules + badge rules behind uniform interface | Avoids 200-line `if/elif` chains as types grow |
| **Clock Abstraction** | `core/clock.py` | Deterministic "today"/"now" calculation | Direct `datetime.now()` breaks streak & regen unit testing |
| **State Machine** | `lessonReducer.ts` (FE), `lesson_sessions.status` (BE) | Explicit legal transitions across async checks | Raw boolean flags allow double-submit & stuck UI states |
| **Unit of Work** | Request-scoped `Session` | Atomic multi-table commits in `/complete` | Partial commits risk XP without streak or unlock updates |

### Patterns Considered and Rejected

| Pattern | Reason Rejected | Future Seam |
|---|---|---|
| **Factory / Abstract Factory** | Registry dictionary + FastAPI `Depends` instantiate everything cleanly | Swap dict entry or DI provider if runtime plugins needed |
| **Singleton** | Stateful singletons break multi-worker statelessness and test isolation | Settings & immutable registry already module-level |
| **Adapter** | Only one persistence engine & internal API exists | `LeaderboardRepository` / `CourseRepository` interfaces already wrap backends |
| **Generic Base Repository** | Leads to leaky `filter_by` abstractions hiding N+1 bugs | Explicit intention-revealing repo methods |
| **CQRS / Event Bus / Outbox** | Overkill for single-DB monolith; synchronous single transaction is simpler | `complete_lesson` domain service method is the seam to emit events in Stage 3 |
| **Microservices / GraphQL / WebSockets** | Unjustified ops complexity; REST JSON satisfies all UI needs | Domain service boundaries mirror future service split |

---

## 13. Test Matrix

| Business Rule | Layer | Test Target |
|---|---|---|
| Hearts deduction & 0-heart failure | Pure + Service + API | `test_hearts_loss_and_attempt_failure` |
| Lazy heart regeneration interval | Pure + Service + Fake Clock | `test_lazy_heart_regeneration_over_clock` |
| Streak increment & gap reset | Pure + Service + Fake Clock | `test_streak_same_day_consecutive_and_gap` |
| Refill gem deduction & insufficient gems error | Service + API | `test_refill_gems_and_insufficient_gems_error` |
| Answer normalization + 5 checkers | Checker Unit Tests | `test_all_five_checkers_and_edge_cases` |
| Zero answer leakage in start payload | API Test | `test_start_attempt_never_leaks_answers` |
| Idempotent completion (double complete = 1x XP) | Service + API | `test_double_complete_is_idempotent` |
| Sequential skill & lesson unlocking | Service + API | `test_skill_completion_unlocks_next` |
| Leaderboard weekly aggregation & pagination | Repository + API | `test_leaderboard_ranking_and_pagination` |
| Zod input/output failure & error normalization | Frontend Vitest | `api-client.test.ts` |
| Lesson reducer state transitions | Frontend Vitest | `lessonReducer.test.ts` |

---

## 14. Traceability Matrix (`implementation_plan.md` Pointers `B1..R7`)

| Pointer | Requirement | Covered By (LLD Artifact) | Status |
|---|---|---|---|
| **B1** | Project setup, CORS, Nunito, Tailwind | `main.py`, `tailwind.config.ts`, `layout.tsx` | Covered |
| **B2** | Centralized SQLite, FK=ON, WAL, Session | `core/database.py`, Alembic | Covered |
| **B3** | 3-layer BE & FE, errors, Clock | `core/{errors,clock,dependencies}.py`, `lib/api-{client,error}.ts` | Covered |
| **B4** | Full schema + constraints + indexes | `models/*.py` (Section 2) | Covered |
| **B5** | Design tokens & shared primitives | `tailwind.config.ts`, `components/ui/*` | Covered |
| **B6** | `.env.example` & `get_current_learner` | `core/config.py`, `core/dependencies.py` | Covered |
| **C1–C3** | Deterministic seed, learner/leaderboard, union schemas | `seed.py`, `schemas/lesson.py` | Covered |
| **C4–C7** | Path repo/service/API, top bar & path UI | `PathService`, `routers/path.py`, `features/path/*` | Covered |
| **D1–D3** | Hosting config, env handling, smoke checks | Section 8 HLD, `README.md` | Covered |
| **L1–L6** | Attempts repo, start, 5 checkers, check, complete, errors | `AttemptRepository`, `LessonService`, `exercise_checkers/*` | Covered |
| **E1–E8** | Reducer player, 5 exercises, feedback bar, hooks, modals | `features/lesson/*`, `ExerciseRegistry`, `OutOfHeartsModal` | Covered |
| **G1–G7** | Daily XP, streak, lazy hearts, refill, goal, dev clock, UI | `GamificationService`, `HeartsService`, `StreakService`, `/api/dev/clock` | Covered |
| **S1–S5** | Profile, achievements, leaderboard, settings, placeholders | `AchievementService`, `LeaderboardService`, `features/{profile,leaderboard}` | Covered |
| **U1–U6** | Duolingo UI polish, animations, SVG mascot, modals/toasts, responsive, dark+TTS | `components/ui/{Toast,Modal}`, `DuoIcons`, responsive `AppShell` | Covered |
| **R1–R7** | README, schema docs, assumptions, tests, quality checks, cleanup, CI | `README.md`, `docs/*`, `tests/*`, `.github/workflows/ci.yml` | Covered |

*(Zero uncovered pointers across `B1..R7`.)*

---

## 15. Interview Talking Points

- **Why Three Layers?** Routers can swap HTTP framework, services enforce business invariants cleanly in Python without HTTP mocks, and SQL queries stay inspectable in repositories with clear N+1 control.
- **How Idempotency Works:** Every answer carries a client-generated `idempotency_key` constrained by `UNIQUE(session_id, idempotency_key)`. Completion uses an atomic conditional `UPDATE ... WHERE status='in_progress'` backed by `UNIQUE(session_id, source)` in `xp_transactions`.
- **Why Lazy Hearts Instead of Cron?** Storing `(hearts, last_heart_lost_at)` computes exact elapsed regeneration on read in `O(1)` math—zero background worker failures, zero DB write amplification when idle.
- **Why Injectable `Clock`?** Separating time acquisition into a `Clock` dependency lets unit tests verify midnight rollovers and missed-day resets in milliseconds, and powers `/api/dev/clock` safely behind `ENVIRONMENT != 'production'`.
- **How Strategy Keeps Exercises Clean:** Both backend `CHECKER_REGISTRY` and frontend `ExerciseRegistry` index by exercise `type` with discriminated unions and a TypeScript `never` check—adding a 6th type fails loudly at compile/startup time until handled.
