# Functional & Edge Case Testing Strategy

**Classification:** `[PROPOSED]`  

---

## 1. Test Stack

- **Backend:** `pytest` + `httpx` (`TestClient` / `AsyncClient`) using an isolated in-memory or temporary-file SQLite database per test suite.
- **Frontend:** `Vitest` + React Testing Library for exercise component state & normalization helpers, plus **Playwright** E2E tests against the running Next.js + FastAPI stack for core user journeys.

---

## 2. Comprehensive Functional & Edge Case Matrix

| Case ID | Scenario | Expected Result | Testing Approach |
|---|---|---|---|
| TC-01 | Correct answer on all 5 exercise types (`MC`, `WB`, `FITB`, `MP`, `TA`) | Green feedback bar (`#D7FFB8`), progress bar advances, zero heart loss, `exercise_attempts.is_correct = true` | Backend unit/API tests (`pytest`) + Playwright E2E |
| TC-02 | Incorrect answer during standard lesson | Red feedback bar (`#FFDFE0`) showing correct answer, `hearts` decrements by 1 (`CHECK >= 0`), exercise queued to end of lesson retry queue | `pytest` transaction test + RTL component test |
| TC-03 | Duplicate answer submission (double-click / network retry with same `idempotency_key`) | Returns identical cached result; **no second heart deduction** | `pytest` concurrent/repeat POST test |
| TC-04 | Lesson completion (first time vs. replay) | First completion awards 15 XP (+5 perfect bonus if 0 mistakes), marks lesson `completed`, unlocks `global_order + 1` lesson; replay awards reduced/practice XP without re-unlocking | `pytest` lesson lifecycle test |
| TC-05 | Duplicate `POST /complete` on already completed session | Returns original completion payload idempotently; **zero duplicate XP** (`UNIQUE(session_id, source)`) | `pytest` idempotency test |
| TC-06 | Hearts reaching `0` mid-lesson | Session transitions to `failed`; Out-of-Hearts modal appears with "Practice to earn hearts" and "End Session" options | `pytest` + Playwright E2E |
| TC-07 | Heart regeneration over time | With `hearts < 5` and `last_heart_lost_at` 35 min ago, `GET /api/me` regenerates `1` heart and updates timer | `pytest` with mocked `datetime.utcnow` |
| TC-08 | Practice refill session | Accessible at `0` hearts; mistakes do not fail session; completion restores `+1` heart (or up to `5`) + awards `10 XP` | `pytest` + Playwright E2E |
| TC-09 | Page refresh mid-lesson | Client reads `session_id` from URL/sessionStorage, calls `GET /api/sessions/{id}`, restores completed exercises & remaining hearts | Playwright `page.reload()` test |
| TC-10 | Interrupted lesson (clicking `X` close button -> "Quit") | Confirmation modal warns progress will be lost; confirming exits to `/learn` without awarding lesson XP | Playwright E2E |
| TC-11 | Direct navigation/API call to locked lesson | Backend returns `403 Forbidden`; frontend redirects or shows locked state | `pytest` + Playwright route test |
| TC-12 | XP & Streak persistence across DB/server restart | Completing a lesson updates SQLite file on disk; restarting FastAPI returns updated XP, streak, and unlocked nodes | Integration test restarting FastAPI against temp `.db` file |
| TC-13 | Same-day vs. next-day vs. missed-day streak logic | Same-day 2nd lesson keeps `current_streak`; next-day increments `+1`; 2+ day gap resets to `1` | `pytest` parameterized timezone/date tests |
| TC-14 | Daily goal boundary & reset | Crossing `50 XP` sets `daily_activity.goal_met = true`; querying on next local calendar day shows `0 / 50` | `pytest` date-boundary test |
| TC-15 | Type-the-Answer normalization | `"  adios! "` matches `"Adiós"` (accent/case/punctuation tolerant) with subtle accent tip | `pytest` `test_validators.py` |
| TC-16 | Word bank duplicate tokens | Sentence with two `"el"` or `"a"` tiles tracks each tile by unique `option_id` / index rather than string value alone | Vitest unit test + `pytest` |
| TC-17 | Backend 500 / network drop during lesson | Frontend shows retry toast without losing current local exercise selection; retries reuse same `idempotency_key` | Playwright route interception (`page.route`) |
| TC-18 | Responsive layouts (375px mobile, 768px tablet, 1280px desktop) | Desktop 3-column layout collapses cleanly to bottom tab bar on mobile; touch targets >= 44px | Playwright viewport assertions |
| TC-19 | Keyboard navigation (`1-4`, `Enter`, `Tab`) | Multiple choice selectable via `1`–`4`; `Enter` triggers Check / Continue; focus rings visible | Playwright keyboard test |
