# Backend Architecture (FastAPI Modular Monolith)

**Classification:** `[PROPOSED]`  
**Stack:** Python 3.12 • FastAPI • SQLAlchemy 2.0 • Pydantic v2 • SQLite • Alembic  

---

## 1. Directory Structure (`backend/`)

```text
backend/
├── alembic/
│   ├── env.py
│   └── versions/
├── app/
│   ├── main.py                  # FastAPI app, CORS, lifespan, router registration
│   ├── core/
│   │   ├── config.py            # Pydantic BaseSettings (DATABASE_URL, CORS_ORIGINS)
│   │   └── database.py          # SQLAlchemy engine, WAL pragmas, get_db dependency
│   ├── models/                  # SQLAlchemy ORM models (course, user, session, gamification)
│   ├── schemas/                 # Pydantic v2 request/response DTOs
│   ├── repositories/            # Data access queries
│   ├── services/                # Pure business logic & atomic transaction orchestration
│   │   ├── path_service.py      # Course tree, unlock state, progress ring calculation
│   │   ├── lesson_service.py    # Session lifecycle, heart guard, completion
│   │   ├── validator_service.py # Answer normalization & 5 exercise-type evaluators
│   │   ├── gamification_service.py # Hearts regen, XP ledger, streaks, daily goals
│   │   ├── leaderboard_service.py  # Ranked cohort + zone calculation
│   │   └── achievement_service.py  # Badge threshold evaluation
│   ├── api/
│   │   └── routes/              # Thin HTTP controllers (no business logic in routes)
│   └── seed.py                  # Idempotent Spanish curriculum & learner seeder
├── tests/
│   ├── conftest.py
│   ├── test_validators.py
│   ├── test_lesson_lifecycle.py
│   └── test_gamification.py
├── requirements.txt
└── Dockerfile
```

---

## 2. Authoritative Server-Side Validation Rules

1. **Answer Validation:** Clients NEVER submit `is_correct` or `xp_earned`. The server loads `exercises.accepted_answers_json` and evaluates the submission using normalized rules per exercise type.
2. **Lesson Access Guard:** `POST /api/lessons/{lesson_id}/start` rejects (`403 Forbidden`) if `user_lesson_progress.status == 'locked'`.
3. **Hearts Guard:** Starting a standard lesson when `hearts <= 0` (after lazy time-regeneration check) returns `409 Conflict` (`OUT_OF_HEARTS`), directing the UI to the Out-of-Hearts / Practice Refill modal.
4. **Idempotent Answer Submission:** Each `POST /api/sessions/{session_id}/answer` requires a client-generated `idempotency_key` (UUID per attempt). Retries return the recorded `ExerciseAttempt` without deducting a second heart.
5. **Idempotent Lesson Completion:** `POST /api/sessions/{session_id}/complete` checks that all exercises in the lesson were answered correctly in that session and uses `UNIQUE(session_id, source)` in `xp_transactions` so duplicate calls never award double XP.
6. **Same-Day Streak Safety:** `gamification_service` compares `today_in_learner_tz` against `users.last_activity_date`:
   - `diff == 0` → same day (streak unchanged)
   - `diff == 1` → consecutive day (`current_streak += 1`, update `longest_streak = max(...)`)
   - `diff > 1` or `NULL` → streak resets to `1`.

---

## 3. Complete REST API Specification

| Method & Route | Purpose | Request Body | Response (`200`/`201`) | Key Errors & Idempotency |
|---|---|---|---|---|
| `GET /health` | Readiness & SQLite health check | — | `{ status, db, course_count }` | `503` if DB unreachable |
| `GET /api/me` | Active learner summary + lazy heart regen | — | `UserSummary` (id, name, total_xp, weekly_xp, daily_xp, daily_goal, streak, hearts, next_heart_at, gems, league) | Triggers lazy heart regen on read |
| `PATCH /api/me/settings` | Update daily XP goal, sound toggle, timezone | `{ daily_xp_goal?, sound_enabled?, timezone? }` | Updated `UserSummary` | `422` invalid goal (`10/20/30/50`) |
| `GET /api/course/path` | Full learning path (units, skills, lessons, node states, unit progress) | — | `LearningPathResponse` | Calculates skill/unit rings dynamically |
| `POST /api/lessons/{lesson_id}/start` | Start standard lesson session | `{}` | `{ session_id, lesson, exercises[], hearts }` (answers stripped!) | `403` if locked; `409` if `hearts == 0`; `404` if unknown lesson |
| `POST /api/practice/start` | Start Practice Refill session (`is_practice_mode=true`) | `{}` | `{ session_id, exercises[] }` (5 review exercises) | Allowed even at `0` hearts |
| `GET /api/sessions/{session_id}` | Resume an active session after page refresh | — | `{ session_id, status, completed_exercise_ids[], current_hearts, lesson }` | `404` if invalid session |
| `POST /api/sessions/{session_id}/answer` | Validate answer for one exercise | `{ exercise_id, answer, idempotency_key }` | `{ is_correct, correct_display, feedback_message, hearts_remaining, session_status, xp_preview }` | Idempotent via `(session_id, idempotency_key)`; `409` if session already failed/completed |
| `POST /api/sessions/{session_id}/complete` | Finalize lesson, award XP, update streak, unlock next node | — | `{ xp_earned, perfect_bonus, total_xp, daily_xp, goal_met, streak_incremented, new_streak, hearts_restored, unlocked_lesson_id, newly_unlocked_achievements[] }` | Idempotent if `session.status == 'completed'`; `400` if exercises unfinished |
| `POST /api/hearts/refill` | Mocked gem-based refill or debug practice refill | `{ method: 'gems' \| 'practice' }` | `{ hearts, gems, next_heart_at }` | `409` if insufficient gems |
| `GET /api/leaderboard` | Ranked Silver League table | — | `{ league_name, resets_in_seconds, entries[] }` | Sorted `weekly_xp DESC` |
| `GET /api/profile` | Learner stats, 7-day XP chart, achievements | — | `{ user, weekly_history[], achievements[] }` | — |
| `POST /api/dev/simulate-day` | Evaluator helper (non-prod or gated flag) to advance/test streak day logic | `{ offset_days: number }` | Updated `UserSummary` | Explicitly marked for assignment streak testability |

---

## 4. Answer Validation Strategy (`validator_service.py`)

- **Multiple Choice / Fill in Blank:** Exact match on selected option `id` or normalized `text` against `is_correct = True` option.
- **Word Bank:** Ordered array comparison of submitted token strings (normalized whitespace), supporting duplicate words by token index/count matching.
- **Match Pairs:** Validates `(left_id, right_id)` share the same `match_pair_key` per tap (can be validated incrementally client-side for responsiveness and verified as complete pairs array on `answer` submit).
- **Type the Answer:**
  1. Lowercase, trim, collapse internal spaces.
  2. Strip trailing/leading punctuation (`.,!?¡¿'`).
  3. Compare exact normalized string AND accent-folded string (`unicodedata.normalize('NFKD', ...)` — if accent-folded matches but exact differs, accept with `"Pay attention to the accents!"` feedback tip, mirroring Duolingo!).
  4. Apply bounded **Levenshtein distance <= 1** for words >= 5 chars to tolerate minor typos with `"You have a small typo"` note (`[PROPOSED]` inspired by Duolingo's observable typo tolerance).
