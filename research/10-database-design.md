# Database Design (SQLite + SQLAlchemy)

**Classification:** `[PROPOSED]` original schema informed by `[DOCUMENTED]` Duolingo engineering concepts (separation of static curriculum vs. mutable learner state, optimistic/atomic ledger updates, idempotent session tracking).  
**Important Note:** Duolingo's internal production database schema is private and proprietary; no internal tables are claimed as verified.

---

## 1. Design Principles & Stored vs. Derived Values

| Value | Stored vs. Calculated | Rationale |
|---|---|---|
| `users.total_xp` | **Stored** (denormalized counter) + backed by `xp_transactions` ledger | Instant header/profile rendering + full auditability; updated atomically inside the same SQLite transaction as `xp_transactions` insert. |
| `users.weekly_xp` | **Stored** (or computed from `xp_transactions` since Monday 00:00 UTC) | Stored on `users` for fast leaderboard sorting across seeded rivals, or derived via indexed `xp_transactions` query. |
| `users.current_hearts` | **Stored** (`0..5`) + `last_heart_lost_at` | Required for time-based regeneration (`+1` heart every 30 min since `last_heart_lost_at`, calculated lazily on read and persisted). |
| `users.current_streak` / `longest_streak` | **Stored** + `last_activity_date` + `daily_activity` history | Allows O(1) header display while `daily_activity` preserves calendar history & daily goal checks. |
| `user_lesson_progress.status` | **Stored** (`locked`, `available`, `completed`) + `best_score` | Explicit state machine prevents client-side tampering and ensures O(1) path rendering. |
| Unit / Skill progress ring % | **Dynamically calculated** from child `user_lesson_progress` rows | Avoids sync drift between lesson completions and skill/unit completion percentages. |
| Leaderboard ranks | **Dynamically calculated** (`ORDER BY weekly_xp DESC, total_xp DESC`) | Always consistent when learner earns XP. |

---

## 2. Entity Relationship Diagram

See [database-erd.mmd](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/diagrams/database-erd.mmd).

```text
courses 1──* units 1──* skills 1──* lessons 1──* exercises 1──* exercise_options
   │                                    │
   │                                    ├──* lesson_sessions 1──* exercise_attempts
   │                                    │
   └─────────* users *──────────────────┴──* user_lesson_progress
                 │
                 ├──* daily_activity
                 ├──* xp_transactions
                 └──* user_achievements *──1 achievements
```

---

## 3. Table Specifications (12 Tables)

### 3.1 `users`
- **Purpose:** Stores learner identity, active course, gamification counters, and settings.
- **Columns:**
  - `id` `INTEGER PRIMARY KEY AUTOINCREMENT`
  - `username` `VARCHAR(50) NOT NULL UNIQUE`
  - `display_name` `VARCHAR(100) NOT NULL`
  - `avatar_color` `VARCHAR(16) NOT NULL DEFAULT '#1CB0F6'`
  - `is_default_learner` `BOOLEAN NOT NULL DEFAULT 0`
  - `active_course_id` `INTEGER REFERENCES courses(id)`
  - `total_xp` `INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0)`
  - `weekly_xp` `INTEGER NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0)`
  - `daily_xp_goal` `INTEGER NOT NULL DEFAULT 50 CHECK (daily_xp_goal IN (10, 20, 30, 50))`
  - `current_streak` `INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0)`
  - `longest_streak` `INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0)`
  - `last_activity_date` `DATE NULL` (stored in learner's timezone `YYYY-MM-DD`)
  - `hearts` `INTEGER NOT NULL DEFAULT 5 CHECK (hearts >= 0 AND hearts <= 5)`
  - `max_hearts` `INTEGER NOT NULL DEFAULT 5`
  - `last_heart_lost_at` `DATETIME NULL`
  - `gems` `INTEGER NOT NULL DEFAULT 250 CHECK (gems >= 0)` (mocked currency)
  - `league_name` `VARCHAR(32) NOT NULL DEFAULT 'Silver League'`
  - `timezone` `VARCHAR(64) NOT NULL DEFAULT 'UTC'`
  - `sound_enabled` `BOOLEAN NOT NULL DEFAULT 1`
  - `created_at` `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`
- **Indexes:** `idx_users_weekly_xp (weekly_xp DESC)`
- **Example Record:** `(1, 'alex_learns', 'Alex Rivera', '#1CB0F6', 1, 1, 340, 145, 50, 5, 12, '2026-12-11', 4, 5, '2026-12-12T01:20:00Z', 250, 'Silver League', 'UTC', 1)`

### 3.2 `courses`
- **Purpose:** Language courses (seeded with Spanish from English).
- **Columns:** `id` PK, `code` `VARCHAR(16) UNIQUE NOT NULL` (`'es-en'`), `title` `VARCHAR(80) NOT NULL`, `source_language` `VARCHAR(40)`, `target_language` `VARCHAR(40)`, `flag_code` `VARCHAR(16)`.

### 3.3 `units`
- **Purpose:** Thematic curriculum sections displayed with colored unit banners on the path.
- **Columns:** `id` PK, `course_id` FK→`courses(id) ON DELETE CASCADE`, `order_index` `INTEGER NOT NULL`, `title` `VARCHAR(120) NOT NULL`, `subtitle` `VARCHAR(255) NOT NULL`, `theme_color` `VARCHAR(16) NOT NULL`, `shadow_color` `VARCHAR(16) NOT NULL`.
- **Constraints:** `UNIQUE (course_id, order_index)`.

### 3.4 `skills`
- **Purpose:** Conceptual topics within a unit (each skill groups 2 lessons and tracks crown mastery).
- **Columns:** `id` PK, `unit_id` FK→`units(id) ON DELETE CASCADE`, `order_index` `INTEGER NOT NULL`, `title` `VARCHAR(120) NOT NULL`, `icon_name` `VARCHAR(40) NOT NULL`, `guidebook_tip` `TEXT NULL`.
- **Constraints:** `UNIQUE (unit_id, order_index)`.

### 3.5 `lessons`
- **Purpose:** Playable nodes along the zigzag learning path.
- **Columns:** `id` PK, `skill_id` FK→`skills(id) ON DELETE CASCADE`, `order_index` `INTEGER NOT NULL`, `global_order` `INTEGER NOT NULL UNIQUE`, `title` `VARCHAR(120) NOT NULL`, `lesson_type` `VARCHAR(24) NOT NULL DEFAULT 'standard'` (`'standard' | 'chest' | 'legendary'`), `xp_reward` `INTEGER NOT NULL DEFAULT 15`.
- **Constraints:** `UNIQUE (skill_id, order_index)`.

### 3.6 `exercises`
- **Purpose:** Individual interactive prompts within a lesson supporting all 5 mandatory types.
- **Columns:**
  - `id` PK
  - `lesson_id` FK→`lessons(id) ON DELETE CASCADE`
  - `order_index` `INTEGER NOT NULL`
  - `exercise_type` `VARCHAR(24) NOT NULL CHECK (exercise_type IN ('multiple_choice','word_bank','match_pairs','fill_in_blank','type_answer'))`
  - `prompt_instruction` `VARCHAR(160) NOT NULL` (e.g., `"Write this in Spanish"`)
  - `prompt_text` `TEXT NOT NULL` (e.g., `"Coffee with milk, please"`)
  - `prompt_audio_text` `VARCHAR(255) NULL` (optional Web Speech API TTS string)
  - `accepted_answers_json` `TEXT NOT NULL` (JSON array of accepted strings or ordered word tokens)
  - `hint_text` `TEXT NULL`
- **Constraints:** `UNIQUE (lesson_id, order_index)`.

### 3.7 `exercise_options`
- **Purpose:** Structured options/tokens/pairs for `multiple_choice`, `word_bank`, `fill_in_blank`, and `match_pairs`.
- **Columns:**
  - `id` PK
  - `exercise_id` FK→`exercises(id) ON DELETE CASCADE`
  - `order_index` `INTEGER NOT NULL`
  - `text` `VARCHAR(200) NOT NULL`
  - `match_pair_key` `VARCHAR(80) NULL` (shared pair identifier or partner text for `match_pairs`)
  - `side` `VARCHAR(10) NULL CHECK (side IN ('left','right'))` (used by `match_pairs`)
  - `is_correct` `BOOLEAN NOT NULL DEFAULT 0` (used by `multiple_choice` / `fill_in_blank`)
  - `icon_hint` `VARCHAR(40) NULL`

### 3.8 `user_lesson_progress`
- **Purpose:** Authoritative per-user progression state for every lesson node.
- **Columns:**
  - `id` PK
  - `user_id` FK→`users(id) ON DELETE CASCADE`
  - `lesson_id` FK→`lessons(id) ON DELETE CASCADE`
  - `status` `VARCHAR(16) NOT NULL DEFAULT 'locked' CHECK (status IN ('locked','available','completed'))`
  - `attempts_count` `INTEGER NOT NULL DEFAULT 0`
  - `best_accuracy` `INTEGER NOT NULL DEFAULT 0` (`0..100`)
  - `crown_level` `INTEGER NOT NULL DEFAULT 0` (`0..1` standard, `2` legendary)
  - `completed_at` `DATETIME NULL`
- **Constraints:** `UNIQUE (user_id, lesson_id)`.
- **Indexes:** `idx_ulp_user_status (user_id, status)`.

### 3.9 `lesson_sessions`
- **Purpose:** Tracks an active or finished lesson run so refresh recovery, duplicate XP prevention, and heart-loss validation happen server-side.
- **Columns:**
  - `id` `VARCHAR(36) PRIMARY KEY` (UUID)
  - `user_id` FK→`users(id) ON DELETE CASCADE`
  - `lesson_id` FK→`lessons(id) ON DELETE CASCADE`
  - `status` `VARCHAR(16) NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed','failed','abandoned'))`
  - `is_practice_mode` `BOOLEAN NOT NULL DEFAULT 0` (heart refill practice bypasses heart loss)
  - `xp_awarded` `INTEGER NOT NULL DEFAULT 0`
  - `perfect_bonus_awarded` `BOOLEAN NOT NULL DEFAULT 0`
  - `correct_count` `INTEGER NOT NULL DEFAULT 0`
  - `incorrect_count` `INTEGER NOT NULL DEFAULT 0`
  - `started_at` `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`
  - `completed_at` `DATETIME NULL`
- **Indexes:** `idx_sessions_user_status (user_id, status)`.

### 3.10 `exercise_attempts`
- **Purpose:** Idempotent per-exercise submission log inside a `lesson_session`.
- **Columns:**
  - `id` PK
  - `session_id` FK→`lesson_sessions(id) ON DELETE CASCADE`
  - `exercise_id` FK→`exercises(id) ON DELETE CASCADE`
  - `attempt_number` `INTEGER NOT NULL DEFAULT 1`
  - `submitted_answer_json` `TEXT NOT NULL`
  - `is_correct` `BOOLEAN NOT NULL`
  - `heart_deducted` `BOOLEAN NOT NULL DEFAULT 0`
  - `idempotency_key` `VARCHAR(64) NOT NULL`
  - `created_at` `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`
- **Constraints:** `UNIQUE (session_id, idempotency_key)` — prevents double-click / retry duplicate heart deductions!

### 3.11 `daily_activity` & `xp_transactions`
- **`daily_activity`:** `id` PK, `user_id` FK, `activity_date` `DATE NOT NULL`, `xp_earned` `INTEGER NOT NULL DEFAULT 0`, `lessons_completed` `INTEGER NOT NULL DEFAULT 0`, `goal_met` `BOOLEAN NOT NULL DEFAULT 0`. `UNIQUE (user_id, activity_date)`.
- **`xp_transactions`:** `id` PK, `user_id` FK, `session_id` FK (nullable), `amount` `INTEGER NOT NULL`, `source` `VARCHAR(32) NOT NULL` (`'lesson_complete' | 'perfect_bonus' | 'practice_refill'`), `created_at` `DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP`. `UNIQUE (session_id, source)` prevents duplicate XP awards!

### 3.12 `achievements` & `user_achievements`
- **`achievements`:** `id` PK, `code` `VARCHAR(40) UNIQUE NOT NULL`, `title` `VARCHAR(80) NOT NULL`, `description` `VARCHAR(200) NOT NULL`, `category` `VARCHAR(32) NOT NULL`, `target_value` `INTEGER NOT NULL`, `badge_color` `VARCHAR(16) NOT NULL`.
- **`user_achievements`:** `id` PK, `user_id` FK, `achievement_id` FK, `progress_value` `INTEGER NOT NULL DEFAULT 0`, `unlocked_at` `DATETIME NULL`. `UNIQUE (user_id, achievement_id)`.

---

## 4. Normalization & Integrity Analysis

- **3NF Compliance:** Curriculum content (`courses → units → skills → lessons → exercises → exercise_options`) is strictly normalized with zero redundant text duplication.
- **Controlled Denormalization:** `users.total_xp`, `users.weekly_xp`, `users.current_streak`, and `users.hearts` are cached on `users` for single-query dashboard headers, guarded by SQLite transactions and `CHECK` constraints (`hearts BETWEEN 0 AND 5`, `total_xp >= 0`).
- **Transaction Boundaries:**
  - **Answer Check (`POST /sessions/{id}/answer`):** Single atomic transaction: verify session `in_progress` → check `idempotency_key` → validate answer → insert `exercise_attempts` → if wrong and not practice mode, `hearts = MAX(0, hearts - 1)`, set `last_heart_lost_at` if needed, and if `hearts == 0`, mark session `failed`.
  - **Lesson Complete (`POST /sessions/{id}/complete`):** Single atomic transaction: verify all exercises in lesson have a correct attempt in this session → verify `session.status == 'in_progress'` (idempotent return if already `'completed'`) → insert `xp_transactions` (`UNIQUE(session_id, source)`) → update `users.total_xp`, `weekly_xp`, `daily_activity`, `current_streak` (increment only once per `activity_date`) → mark `user_lesson_progress = 'completed'` and unlock next `global_order + 1` lesson → evaluate `user_achievements`.

---

## 5. SQLite DDL & SQLAlchemy Model Conventions

```sql
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    avatar_color VARCHAR(16) NOT NULL DEFAULT '#1CB0F6',
    is_default_learner BOOLEAN NOT NULL DEFAULT 0,
    active_course_id INTEGER REFERENCES courses(id),
    total_xp INTEGER NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
    weekly_xp INTEGER NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0),
    daily_xp_goal INTEGER NOT NULL DEFAULT 50 CHECK (daily_xp_goal IN (10, 20, 30, 50)),
    current_streak INTEGER NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
    longest_streak INTEGER NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
    last_activity_date DATE NULL,
    hearts INTEGER NOT NULL DEFAULT 5 CHECK (hearts >= 0 AND hearts <= 5),
    max_hearts INTEGER NOT NULL DEFAULT 5,
    last_heart_lost_at DATETIME NULL,
    gems INTEGER NOT NULL DEFAULT 250 CHECK (gems >= 0),
    league_name VARCHAR(32) NOT NULL DEFAULT 'Silver League',
    timezone VARCHAR(64) NOT NULL DEFAULT 'UTC',
    sound_enabled BOOLEAN NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```
*(Full 12-table SQLAlchemy 2.0 declarative models will live in `backend/app/models/` and migrations in `backend/alembic/versions/`.)*
