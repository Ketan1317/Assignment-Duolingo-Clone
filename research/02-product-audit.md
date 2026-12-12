# Product Audit — Official Duolingo Web Application

**Observation Date:** 2026-12-12  
**Primary Sources:** `https://www.duolingo.com/`, `https://blog.duolingo.com/hub/design/` (redirect from `https://design.duolingo.com/`), guest session `/register → /welcome → /lesson → /learn`  

---

## 1. End-to-End Product Flow Verified (`[VERIFIED]`)

1. **Landing (`/`):** Split hero showcasing Duo/character animation alongside headline *"The most fun way to learn languages, chess, and more!"* (`480×88px`), primary green `"Get started"` CTA (`330×50px`), and secondary `"I ALREADY HAVE AN ACCOUNT"` button (`330×50px`), plus bottom horizontal language selector flag strip (`36×28px` SVGs). Screenshot: [landing-desktop.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/learning-path/landing-desktop.png).
2. **Unauthenticated Onboarding (`/register` → `/welcome`):** Selecting Spanish (`41.8M learners`) provisions an anonymous guest ID immediately without login or CAPTCHA, guiding the learner through short goal/motivation cards (`hdyhau`, `learningReason`, `proficiency`, `courseOverview`, `dailyGoal`, `choosePath`) directly into `/lesson`.
3. **Interactive Lesson Loop (`/lesson`):** Presents ~13–15 varied exercises per lesson (`select`, `assist`, `match`, `translate`) with real-time progress bar (`16px` height + `3px` shine), 5 hearts (`-1` on mistake, wrong exercises recycled into lesson review), instant `140px` feedback bar, and sound cues.
4. **Post-Lesson Celebration & Funnel:** Displays `Total XP`, accuracy %, `Spanish Score`, `1-day streak`, `Streak Goal` picker, `Daily Quests` progress, `+5 gems`, and a `"Time to create a profile!"` modal with a **`"LATER"`** escape hatch into `/learn`.
5. **Guest Learning Path (`/learn`):** 3-column desktop workspace:
   - Left navigation rail: `duolingo` wordmark + `Learn`, `Leaderboards`, `Quests`, `Shop`, `Profile`, `More`.
   - Center column: Green Unit 1 Banner (`"SECTION 1, UNIT 1 — Order at a café"` + `"GUIDEBOOK"`), winding circular lesson nodes (`70×65px`), active node concentric progress ring + bouncing `"START"` tooltip + `"Order at a café — Lesson 2 of 3 — START +10 XP"` popover, Treasure Chest node, Trophy node, and Duo mascot. Screenshot: [learn-path-desktop.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/learning-path/learn-path-desktop.png).
   - Right stats rail: Course Flag (`1`), Streak Flame (`1`), Gems (`505`), Hearts (`4`), `"Unlock Leaderboards! Complete 2 more lessons to start competing"`, `"Daily Quests (10/10)"`, and `"Create a profile to save your progress!"`.

---

## 2. Accessibility & Route Gating Summary (`[VERIFIED]`)

| Route | Guest Behavior | Assignment Adaptation (`[PROPOSED]`) |
|---|---|---|
| `/` | Public landing page | Redirect directly to `/learn` (or show fast "Continue Learning" hero) since default learner is logged in |
| `/learn` | Fully functional guest learning path | Seeded 3-unit Spanish path (Completed + Available + Locked states visible immediately) |
| `/lesson` | Fully functional guest lesson loop | `/lesson/[lessonId]` + `/lesson/practice` powered by FastAPI + SQLite |
| `/leaderboard` | Empty container until 3 lessons done | Immediate seeded Silver League cohort on `/leaderboard` |
| `/quests` & `/shop` | Rendered loading spinner in guest snapshot | Dedicated live `/quests` & mocked `/shop` pages |
| `/profile` | `/profile` returned 404; left-rail `Profile` opened `/learn?sign-up` login modal | Dedicated `/profile` showing Alex Rivera stats, 7-day XP chart, and 6 achievements |
| `/settings` | Not reached due to login modal stop | Dedicated `/settings` with Daily Goal selector, Sound toggle, Simulated Day helper, and placeholders |
