# Network & API Architecture Analysis

**Observation Date:** 2026-12-12  
**Sources:** `[VERIFIED]` Non-sensitive network endpoints observed during unauthenticated guest inspection on `duolingo.com` + `[DOCUMENTED]` Duolingo engineering blog posts.  
**Note:** All IDs below reflect public/anonymous guest traffic; no private credentials or session cookies were collected, and our clone uses an independently authored FastAPI backend.

---

## 1. Observed Duolingo Endpoint Patterns (`[VERIFIED]`)

| Domain / Path Pattern | Method | Purpose Observed | Key Architectural Takeaway for Our Clone |
|---|---|---|---|
| `/api/1/courses/list` | `GET` | Public course catalog metadata | Separate static curriculum catalog from per-user progress |
| `/2023-05-23/users/<id>?fields=currentCourse` | `GET` | Hydrates active course, unit/skill tree, hearts, gems, and streak | Use sparse/clean DTO (`GET /api/me` + `GET /api/course/path`) |
| `/2023-05-23/sessions` | `POST` | Initializes a lesson session & returns challenge array | Server-generated UUID `session_id` + stripped exercise options (`POST /api/lessons/{id}/start`) |
| `/2023-05-23/sessions/<sessionId>` | `PUT` | Submits completed session payload for XP & progress update | Atomic server-side completion (`POST /api/sessions/{id}/complete`) |
| `/api/1/sync/challenge_response/batch` & `/sync/batch` | `POST` | Batched exercise telemetry & learning event sync | For our clone, per-answer validation (`POST /api/sessions/{id}/answer`) gives immediate authoritative heart & answer verification with `idempotency_key` |
| `goals-api.duolingo.com/users/<id>/quests` & `/progress` | `GET` | Daily quests & goal progress | Served directly from SQLite `daily_activity` in our monolith |
| `duolingo-leaderboards-prod.../leaderboards/<cohort>/users/<id>` | `GET` | Weekly league standings | Served via `GET /api/leaderboard` sorted by `weekly_xp DESC` |
| `duolingo-achievements-prod.../users/<id>/achievements` | `GET` | Achievement unlock states | Computed & persisted in `user_achievements` |

---

## 2. Client-Server Synchronization Takeaways (`[DOCUMENTED]` + `[PROPOSED]`)

1. **Non-Blocking UI Responsiveness:** Duolingo decouples local UI interactions (card selection, word bank reordering, match-pair matching) from network round-trips so taps feel instantaneous.
2. **Authoritative Server Ledger:** Unlike Duolingo's batched session-end model for telemetry, our assignment requires preventing duplicate heart deductions, unauthorized lesson unlocks, and client-side XP manipulation. Therefore:
   - Match-pair tapping runs locally for instant feedback and posts the verified pairs once at pair completion (`POST /api/sessions/{id}/answer`).
   - Every exercise check hits `POST /api/sessions/{id}/answer` with an `idempotency_key` so retries never double-deduct hearts.
   - Only `POST /api/sessions/{id}/complete` mints XP (`UNIQUE(session_id, source)`), increments streak, and unlocks `global_order + 1`.
3. **Cache Invalidation (`TanStack Query`):** On lesson completion, invalidate `['me']`, `['path']`, `['leaderboard']`, and `['profile']` so every screen reflects the exact SQLite state immediately.
