# Seed Data Plan (Original Spanish Course)

**Status:** `[PROPOSED]` (Original curriculum authored specifically for this assignment; no proprietary Duolingo lesson database copied)  
**Target Scale:** 1 Language Course (Spanish from English) • 3 Units • 6 Skills • 12 Lessons • 60 Exercises • 1 Default Learner • 9 Seeded Leaderboard Rivals (10 total league participants)  

---

## 1. Design Principles for Evaluators

When an evaluator opens the deployed application for the first time, they must immediately observe:
1. **Completed State:** Unit 1 → Skill 1 ("Basics & Greetings") has completed lessons with a gold/checked ring and earned crowns.
2. **Available (Current) State:** Unit 1 → Skill 2 ("Food & Dining") has Lesson 3 active/available with a bouncing "START" popover.
3. **Locked State:** Unit 2 and Unit 3 skills/lessons are visually locked (`#E5E5E5` / `#AFAFAF`) and cannot be bypassed until prerequisites are met.
4. **All 5 Exercise Types:** Every lesson contains a balanced mix of **Multiple Choice**, **Word Bank**, **Match Pairs**, **Fill in the Blank**, and **Type the Answer** (5 exercises per lesson = 60 exercises total).
5. **Active Gamification State:** Default learner starts with a **5-day streak**, **340 Total XP**, **45 / 50 Daily XP** (one 15 XP lesson away from completing the Daily Goal!), **4 / 5 Hearts** (showing heart recovery countdown or practice refill capability), **250 Gems**, and **2 unlocked Achievements** + **3 in-progress Achievements**.

---

## 2. Course Hierarchy

### Course
- **Code:** `es-en`
- **Title:** `Spanish`
- **From Language:** `English` (`en`)
- **Target Language:** `Spanish` (`es`)
- **Flag Code:** `es`

### Units & Skills (3 Units, 6 Skills, 12 Lessons)

| Unit # | Unit Title | Unit Subtitle | Accent Theme | Skill # | Skill Title | Lessons | Initial State for Seeded Learner |
|---|---|---|---|---|---|---|---|
| 1 | **Unit 1: First Steps** | Greet people & order simple meals | Feather Green (`#58CC02`) | 1 | **Greetings & Politeness** | L1: Hello & Goodbye<br>L2: Polite Phrases | **Completed** (L1 & L2 done, 1 Crown) |
| 1 | **Unit 1: First Steps** | Greet people & order simple meals | Feather Green (`#58CC02`) | 2 | **Café & Basics** | L3: Drinks & Bread<br>L4: Ordering at a Café | **Available** (L3 active, L4 locked until L3 done) |
| 2 | **Unit 2: Everyday Life** | Talk about family, home & routines | Cece Purple / Macaw (`#CE82FF` / `#1CB0F6`) | 3 | **Family & People** | L5: Close Family<br>L6: Describing People | **Locked** |
| 2 | **Unit 2: Everyday Life** | Talk about family, home & routines | Cece Purple / Macaw (`#CE82FF` / `#1CB0F6`) | 4 | **Numbers & Time** | L7: Counting 1–10<br>L8: Days & Hours | **Locked** |
| 3 | **Unit 3: Getting Around** | Navigate the city, weather & travel | Beetle Teal / Fox (`#00CD9C` / `#FF9600`) | 5 | **City & Directions** | L9: Places in Town<br>L10: Left, Right & Straight | **Locked** |
| 3 | **Unit 3: Getting Around** | Navigate the city, weather & travel | Beetle Teal / Fox (`#00CD9C` / `#FF9600`) | 6 | **Travel & Weather** | L11: At the Station<br>L12: Sun & Rain | **Locked** |

---

## 3. Exercise Distribution Blueprint (60 Exercises = 12 Lessons × 5 Exercises)

Every lesson follows a deliberate pedagogical arc across its 5 exercises:
1. **Exercise 1:** `multiple_choice` — Warm-up recognition (tap 1 of 3–4 cards)
2. **Exercise 2:** `word_bank` — Guided translation assembly (tap word tiles into answer tray)
3. **Exercise 3:** `fill_in_blank` — Contextual grammar/vocabulary selection or completion
4. **Exercise 4:** `match_pairs` — Rapid 4-pair Spanish↔English vocabulary matching
5. **Exercise 5:** `type_answer` — Active recall free-text translation (with accepted alternatives & typo tolerance)

*(12 lessons × 5 exercises = 60 exercises total: 12 of each mandatory exercise type!)*

---

## 4. Sample Lesson Content Specification (Unit 1 & 2 Highlights)

### Lesson 1: Hello & Goodbye (Completed)
1. **MC:** "How do you say **Hello** in Spanish?" → Options: `Hola` (correct), `Adiós`, `Gracias`, `Agua`
2. **WB:** Translate **"Good morning, friend"** → Tiles: `Buenos`, `días`, `amigo`, `noches`, `agua` → Answer: `["Buenos", "días", "amigo"]`
3. **FITB:** Complete: `"_____, ¿cómo estás?"` (Hello, how are you?) → Options: `Hola` (correct), `Pan`, `Leche`, `Adiós`
4. **MP:** Pairs: `Hola ↔ Hello`, `Adiós ↔ Goodbye`, `Buenas noches ↔ Good night`, `Hasta luego ↔ See you later`
5. **TA:** Type in Spanish: **"Goodbye"** → Accepted: `["Adiós", "Adios"]`

### Lesson 3: Drinks & Bread (First Available Lesson for Evaluator!)
1. **MC:** "Which one of these is **water**?" → Options: `el agua` (correct), `el pan`, `el café`, `la leche`
2. **WB:** Translate **"Coffee with milk, please"** → Tiles: `Café`, `con`, `leche`, `por`, `favor`, `té`, `pan` → Answer: `["Café", "con", "leche", "por", "favor"]`
3. **FITB:** Complete: `"Yo bebo _____ por la mañana."` (I drink coffee in the morning.) → Options: `café` (correct), `pan`, `mesa`, `hola`
4. **MP:** Pairs: `el agua ↔ the water`, `el pan ↔ the bread`, `la leche ↔ the milk`, `el té ↔ the tea`
5. **TA:** Type in English: **"Yo como pan"** → Accepted: `["I eat bread"]`

### Lesson 4: Ordering at a Café
1. **MC:** "How do you say **the bill / check**?" → `la cuenta` (correct), `la mesa`, `el menú`, `el vaso`
2. **WB:** Translate **"I want a glass of water"** → `["Quiero", "un", "vaso", "de", "agua"]` (distractors: `una`, `pan`)
3. **FITB:** `"¿Me trae el _____, por favor?"` (Can you bring me the menu, please?) → `menú`
4. **MP:** `quiero ↔ I want`, `la mesa ↔ the table`, `el vaso ↔ the glass`, `la cuenta ↔ the bill`
5. **TA:** Type in Spanish: **"A coffee, please"** → Accepted: `["Un café, por favor", "Un cafe por favor", "Un café por favor"]`

*(Lessons 2 and 5–12 follow the identical 5-exercise pattern with original everyday vocabulary for polite expressions, family members, numbers 1–10, days/time, town places, directions, transit, and weather—totalling exactly 60 exercises in `backend/app/seed.py`.)*

---

## 5. Seeded Learner & Gamification Data

### Default Learner (`id = 1`)
- **Username:** `alex_learns`
- **Display Name:** `Alex Rivera`
- **Avatar Initials / Color:** `AR` / `#1CB0F6`
- **Total XP:** `340`
- **Weekly XP:** `145`
- **Daily XP Goal:** `50`
- **Today's XP:** `45` (triggers immediate "Daily Goal Reached!" celebration when evaluator completes Lesson 3!)
- **Current Streak:** `5` days (last 5 consecutive days seeded in `daily_activity`, **excluding today** so completing Lesson 3 increments streak from `5 → 6` live!)
- **Longest Streak:** `12` days
- **Hearts:** `4` / `5` (with `last_heart_lost_at` set 10 minutes ago so evaluator can see the heart regeneration timer AND test losing hearts or using Practice Refill)
- **Gems (Mocked):** `250`
- **League:** `Silver League`

### Seeded Leaderboard Cohort (10 Users in Silver League)

| Rank | Display Name | Username | Weekly XP | Streak | Promotion / Demotion Zone |
|---|---|---|---|---|---|
| 1 | Elena Vance | `elena_v` | 310 | 19 | Top 3 — Promotion Zone |
| 2 | Mateo Chen | `mateo_c` | 265 | 14 | Top 3 — Promotion Zone |
| 3 | Priya Nair | `priya_n` | 210 | 9 | Top 3 — Promotion Zone |
| 4 | Liam O'Connor | `liam_o` | 175 | 7 | Safe Zone |
| 5 | **Alex Rivera (You)** | `alex_learns` | **145** | **5** | **Safe Zone** (completing 1 lesson jumps to #4 or #3!) |
| 6 | Sofia Kim | `sofia_k` | 130 | 6 | Safe Zone |
| 7 | Noah Patel | `noah_p` | 105 | 4 | Safe Zone |
| 8 | Maya Brooks | `maya_b` | 70 | 2 | Safe Zone |
| 9 | Lucas Silva | `lucas_s` | 35 | 1 | Demotion Zone |
| 10 | Hana Sato | `hana_s` | 15 | 0 | Demotion Zone |

### Seeded Achievements (6 Badges)

| Code | Title | Description | Condition | Initial State (`Alex`) |
|---|---|---|---|---|
| `first_lesson` | **First Steps** | Complete your first lesson | `lessons_completed >= 1` | Unlocked (`2/1`) |
| `xp_100` | **Scholar** | Earn 100 total XP | `total_xp >= 100` | Unlocked (`340/100`) |
| `streak_7` | **Wildfire** | Reach a 7-day learning streak | `longest_streak >= 7` | Unlocked (`12/7`) |
| `xp_500` | **Sage** | Earn 500 total XP | `total_xp >= 500` | In Progress (`340/500`) |
| `unit_1_master` | **Unit 1 Champion** | Complete all lessons in Unit 1 | `unit_1_lessons == 4` | In Progress (`2/4`) |
| `perfect_lesson` | **Perfectionist** | Finish a lesson with zero mistakes | `perfect_lessons >= 1` | Locked (`0/1`) |
