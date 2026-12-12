# Gamification Systems Reverse Engineering

**Classification Legend:** `[VERIFIED]` Direct observation • `[DOCUMENTED]` Official Duolingo Help/Blog • `[INFERRED]` Observable behavior inference • `[PROPOSED]` Assignment implementation specification  

---

## 1. Hearts vs. Energy System (Critical Divergence)

- **Official Duolingo Status (`[DOCUMENTED]`):** Historically Duolingo used a **5-Heart** system for free learners (lose 1 heart per wrong answer; refill via time regeneration, practice sessions, gems, or Super Duolingo). More recently, Duolingo introduced an **Energy (Pink Battery)** stamina mechanic in newer versions where energy fluctuates during lessons and recharges over time or with correct answers (`support.duolingo.com`).
- **Assignment Requirement (`REQ-LESSON-09`, `REQ-GAME-03`):** Explicitly specifies **Hearts**: *"Hearts: lose one on a wrong answer; lesson end/failure handled"* and *"Hearts regeneration over time or via a mocked 'practice/refill'"*.
- **Proposed Implementation (`[PROPOSED]`):**
  - Maximum hearts: `5`, Initial seeded hearts for evaluator: `4 / 5`.
  - Wrong answer during standard lesson: `-1` heart (never below `0`).
  - **Hearts == 0 mid-lesson:** Lesson session immediately transitions to `failed`; **Out-of-Hearts Modal** opens offering **"Practice to earn a heart"** (routes to `/lesson/practice`) or **"Refill with Gems (50 gems)"** (mocked) or **"End Lesson"**.
  - **Time Regeneration:** `+1` heart every `30 minutes` (`1800s`) elapsed since `last_heart_lost_at` (calculated lazily on server read and persisted to SQLite).
  - **Practice Refill (`/lesson/practice`):** 5-exercise review session where mistakes do NOT deduct hearts; completion restores `+1` heart (up to `5`) and awards `10 XP`.

---

## 2. Experience Points (XP)

- **Official Behavior (`[DOCUMENTED]`):** Earned upon completing lessons, practice sessions, and daily/friends quests; feeds weekly Leagues and Daily Goals. Timed `2x XP` boosts appear from chests/milestones.
- **Proposed Assignment Rules (`[PROPOSED]`):**
  - Standard lesson first completion: **`+15 XP`**
  - Perfect lesson bonus (0 incorrect attempts in session): **`+5 XP`** (total `20 XP`)
  - Replay of already completed lesson: **`+10 XP`**
  - Practice refill session: **`+10 XP`**
  - Authoritative ledger (`xp_transactions`) enforces `UNIQUE(session_id, source)` so double-submitting `/complete` never mints duplicate XP.

---

## 3. Streak Engine

- **Official Behavior (`[DOCUMENTED]`):** Consecutive calendar days with at least 1 completed lesson in the learner's local timezone; Streak Freezes protect missed days (`duolingo.com/help`). Duolingo uses optimistic frontend updates backed by timezone-aware server validation and optimistic locking (`blog.duolingo.com`).
- **Proposed Assignment Rules (`[PROPOSED]`):**
  - Evaluated inside `POST /api/sessions/{id}/complete` using learner's `timezone` (`ZoneInfo`, default `UTC`).
  - Let `today = local_date(now_utc, user.timezone)`.
  - If `user.last_activity_date is None`: `current_streak = 1`.
  - Else if `today == user.last_activity_date`: same-day repeat lesson → `current_streak` **unchanged** (`streak_incremented = false`).
  - Else if `(today - user.last_activity_date).days == 1`: consecutive day → `current_streak += 1`, `longest_streak = max(longest_streak, current_streak)`, `streak_incremented = true`.
  - Else (`days > 1`): missed >= 1 day → `current_streak = 1` (reset).
  - **Evaluator Testability (`REQ-GAME-01`):** Provide a `/settings` developer helper calling `POST /api/dev/simulate-day` (shifts `last_activity_date` & `daily_activity` back by 1 day) so an evaluator can test streak increments without waiting 24 hours.

---

## 4. Daily XP Goals & Quests

- **Official Behavior (`[DOCUMENTED]`):** Learners pick daily XP targets and complete rotating Daily Quests (e.g., Earn 50 XP, Score 80%+ in 3 lessons).
- **Proposed Assignment Rules (`[PROPOSED]`):**
  - Configurable Daily XP Goal in `/settings`: `10` (Casual), `20` (Regular), `30` (Serious), `50` (Intense — default for Alex Rivera).
  - Seeded `Alex Rivera` starts at `45 / 50 XP` today so finishing Lesson 3 triggers the **Daily Goal Reached!** celebration immediately.
  - Daily Quests card tracks 3 live SQLite-derived quests:
    1. *Earn 50 XP today* (`daily_xp / 50`)
    2. *Complete 1 lesson today* (`lessons_completed_today / 1`)
    3. *Score 90%+ on a lesson* (`best_today_accuracy >= 90`)

---

## 5. Weekly Leaderboard (Leagues)

- **Official Behavior (`[DOCUMENTED]`):** 30-learner weekly cohorts from Bronze to Diamond League; top ranks promote on Sunday night, bottom ranks demote.
- **Proposed Assignment Rules (`[PROPOSED]`):**
  - Seeded **Silver League** with 10 learners (`Alex Rivera` + 9 rivals).
  - Ranked live via `ORDER BY weekly_xp DESC, total_xp DESC`.
  - Visual zones: **Top 3 Promotion Zone** (`#58CC02` green divider), **Ranks 4–8 Safe Zone**, **Ranks 9–10 Demotion Zone** (`#FF4B4B` red divider).
  - Highlighted row for current learner (`#DDF4FF` tint + `#84D8FF` border).

---

## 6. Achievements

- **Official Behavior (`[DOCUMENTED]`):** Multi-tier badges displayed on Learner Profile (Wildfire, Sage, Scholar, Perfectionist, etc.).
- **Proposed Assignment Rules (`[PROPOSED]`):**
  - 6 server-evaluated badges persisted in `achievements` & `user_achievements` (`first_lesson`, `xp_100`, `streak_7`, `xp_500`, `unit_1_master`, `perfect_lesson`), displayed on `/profile` with progress bars and unlock toasts upon lesson completion.
