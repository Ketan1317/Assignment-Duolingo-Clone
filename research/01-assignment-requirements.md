# Assignment Requirements Analysis

**Source Document:** [Assignment Duolingo Clone.docx](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/Assignment%20Duolingo%20Clone.docx)  
**Document Title:** Duolingo Web App — SDE Fullstack Assignment  
**Estimated Effort:** ~24 hours of work  
**Classification Date:** 2026-12-12  

---

## 1. Requirement Classification Legend

- **Mandatory:** Core functional, technical stack, UX, or documentation requirement explicitly marked as "Must Have" or required under "Important Notes" / "Description".
- **Optional:** Explicitly listed under "Bonus (Optional)" or marked optional in the Technical Stack note.
- **Mocked or placeholder:** Explicitly permitted to be mocked or shown as a "Coming Soon" placeholder.
- **Submission requirement:** Required deliverable, repository structure, hosting, or submission artifact.
- **Evaluation criterion:** Explicit rubric dimension against which the submission will be judged during evaluation and interview.

---

## 2. Extracted Requirements Inventory

### 2.1 Core Technical & Architectural Constraints

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-TECH-01 | Frontend Framework: Next.js (TypeScript) | Mandatory | "Frontend: Next.js (TypeScript)" |
| REQ-TECH-02 | Backend Framework: Python with FastAPI / Django | Mandatory | "Backend: Python with FastAPI / Django" (Proposed: FastAPI + SQLAlchemy + Pydantic + Alembic) |
| REQ-TECH-03 | Database: SQLite with custom schema | Mandatory | "Database: SQLite (design your own schema)" & "Database Design: design your own database schema. This will be evaluated." |
| REQ-TECH-04 | Original work (no repository cloning/plagiarism) | Mandatory | "Original Work: plagiarism from existing repositories will result in immediate disqualification." |
| REQ-TECH-05 | Code understanding for interview | Mandatory | "must understand every line of code you submit and be prepared to explain your implementation decisions during the evaluation interview." |
| REQ-TECH-06 | Small seeded course content (1 language, handful of skills) | Mandatory | "you only need a small amount of seeded course content (one language, a handful of skills)." |

### 2.2 Learning Path / Skill Tree (Core Feature 1)

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-PATH-01 | Visual path/tree of units and skills | Mandatory | "Recreate the Duolingo home path. A visual path/tree of units and skills with lock/unlock progression" |
| REQ-PATH-02 | Completed vs available vs locked states | Mandatory | "Completed vs available vs locked states" |
| REQ-PATH-03 | Progress rings / crowns per skill | Mandatory | "Progress rings/crowns per skill" |
| REQ-PATH-04 | Top/header bar with streak, XP, hearts, and mocked gems | Mandatory | "Top bar showing streak, XP, hearts, and (mocked) gems" |
| REQ-PATH-05 | Path navigation and progress visuals | Mandatory | "Path navigation and progress visuals" |

### 2.3 Lesson Player — The Core Loop (Core Feature 2)

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-LESSON-01 | Sequence of exercises in a lesson | Mandatory | "Implement a lesson made of a sequence of exercises." |
| REQ-LESSON-02 | Exercise Type: Multiple Choice | Mandatory | "Multiple exercise types: multiple choice..." |
| REQ-LESSON-03 | Exercise Type: Translate (Word Bank / Tap-the-words) | Mandatory | "...translate (word bank/tap-the-words)..." |
| REQ-LESSON-04 | Exercise Type: Match Pairs | Mandatory | "...match pairs..." |
| REQ-LESSON-05 | Exercise Type: Fill in the Blank | Mandatory | "...fill in the blank..." |
| REQ-LESSON-06 | Exercise Type: Type the Answer | Mandatory | "...and type-the-answer" |
| REQ-LESSON-07 | Immediate correct/incorrect feedback bar | Mandatory | "Immediate correct/incorrect feedback with the signature feedback bar" |
| REQ-LESSON-08 | Lesson progress bar | Mandatory | "Progress bar across the lesson" |
| REQ-LESSON-09 | Hearts deduction & lesson end/failure handling | Mandatory | "Hearts: lose one on a wrong answer; lesson end/failure handled" |
| REQ-LESSON-10 | Award XP and mark skill progress on completion | Mandatory | "Award XP and mark the skill's progress on completion" |
| REQ-LESSON-11 | Animated feedback inside lesson player | Mandatory | "The lesson player with animated feedback" |

### 2.4 Gamification & Progress (Core Feature 3)

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-GAME-01 | Daily streak counter | Mandatory | "Streak counter that increments on daily activity (day logic can be simulated/testable)" |
| REQ-GAME-02 | XP totals & simple leaderboard | Mandatory | "XP totals and a simple leaderboard (can be seeded)" |
| REQ-GAME-03 | Hearts regeneration over time or mocked practice/refill | Mandatory | "Hearts regeneration over time or via a mocked 'practice/refill'" |
| REQ-GAME-04 | Daily goal / XP goal indicator | Mandatory | "Daily goal / XP goal indicator" |
| REQ-GAME-05 | Per-user persistent progress | Mandatory | "All progress (XP, streak, hearts, completed skills) must persist per user" & "All learner progress must persist" |

### 2.5 Content Management & Learner Profile (Core Feature 4)

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-CONT-01 | DB-stored & seeded course hierarchy | Mandatory | "Course content (units, skills, lessons, exercises) stored in the database and seeded" |
| REQ-CONT-02 | Pre-seeded sample learner with progress | Mandatory | "Seed one language course with a few units/skills/lessons and varied exercises, plus a sample learner with some progress, so the app is immediately usable." |
| REQ-CONT-03 | Learner profile page | Mandatory | "A learner profile page with stats (streak, total XP, achievements)" |

### 2.6 Duolingo Experience & Visual Fidelity (Core Feature 5)

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-UX-01 | Exact UI/UX look-and-feel parity | Mandatory | "look and feel should be exactly the same." & "UI Design: your application should totally resemble Duolingo's design. Study Duolingo's UI carefully before starting." |
| REQ-UX-02 | Playful, colorful UI with mascot-style flourishes | Mandatory | "Playful, colorful, gamified UI with mascot-style flourishes" |
| REQ-UX-03 | Modals, toasts, and celebratory states | Mandatory | "Modals (lesson complete, out of hearts), toasts, and celebratory states" |
| REQ-UX-04 | Settings placeholders | Mandatory | "Settings placeholders" |

### 2.7 Mocked / Placeholder Sections

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-MOCK-01 | Speech recognition / pronunciation exercises | Mocked or placeholder | "Real speech recognition / pronunciation exercises" ("a simple 'Coming Soon' is sufficient") |
| REQ-MOCK-02 | In-app purchases / Super subscription / gems | Mocked or placeholder | "In-app purchases / Super subscription (gems can be mocked)" |
| REQ-MOCK-03 | Friends / social features (seeded leaderboard allowed) | Mocked or placeholder | "Friends / social features (leaderboard can be seeded)" |
| REQ-MOCK-04 | Multiple languages (1 seeded language sufficient) | Mocked or placeholder | "Multiple languages (one seeded language is enough)" |
| REQ-MOCK-05 | Simplified authentication (default logged-in learner) | Mocked or placeholder | "Real user authentication may be simplified (assume a default logged-in learner)" |

### 2.8 Optional / Bonus Features

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-OPT-01 | Audio for exercises (TTS or seeded audio) | Optional | "Audio can be optional/placeholder" & "Audio for exercises (text-to-speech or seeded audio)" |
| REQ-OPT-02 | Achievements / badges system | Optional | "Achievements / badges system" (Note: Profile page also mentions showing achievements under Core Feature 4, so displaying seeded/computed achievements is strongly recommended.) |
| REQ-OPT-03 | Real functioning leaderboard across seeded users | Optional | "Real functioning leaderboard across seeded users" |
| REQ-OPT-04 | Timed practice / "legendary" challenge mode | Optional | "Timed practice / 'legendary' challenge mode" |
| REQ-OPT-05 | Dark mode | Optional | "Dark mode" |
| REQ-OPT-06 | Responsive design (mobile, tablet, desktop) | Optional | "Responsive design (mobile, tablet, desktop)" (Strongly recommended for modern UI parity.) |

### 2.9 Deliverables & Submission Requirements

| ID | Requirement | Category | Details from Assignment Document |
|---|---|---|---|
| REQ-SUB-01 | Public GitHub repository (`frontend/` & `backend/`) | Submission requirement | "Source Code: a public GitHub repository containing frontend/ and backend/." & "Upload your code to GitHub and ensure the repository is public." |
| REQ-SUB-02 | Comprehensive README | Submission requirement | "README with setup instructions, tech stack used, architecture overview, database schema, API overview, and any assumptions made." |
| REQ-SUB-03 | Live deployed application demo link | Submission requirement | "Demo: a hosted, working link." & "Deploy your application (Vercel, Netlify, Render, Railway, or any cloud service)." |
| REQ-SUB-04 | Submit both GitHub URL and deployed URL | Submission requirement | "Submit both the GitHub repository link and the deployed application link." |

### 2.10 Evaluation Criteria

| ID | Criterion | Category | What Evaluators Look For |
|---|---|---|---|
| EVAL-01 | Functionality | Evaluation criterion | All core features working correctly, including the lesson loop and gamification (XP, streak, hearts) |
| EVAL-02 | UI/UX | Evaluation criterion | Visual similarity to the original app's design and UX patterns |
| EVAL-03 | Database Design | Evaluation criterion | Well-structured schema with proper relationships |
| EVAL-04 | Backend / API Design | Evaluation criterion | Clean, sensible API design and architecture |
| EVAL-05 | Code Quality | Evaluation criterion | Clean, readable, and well-organized code |
| EVAL-06 | Code Modularity | Evaluation criterion | Proper separation of concerns, reusable components |
| EVAL-07 | Code Understanding | Evaluation criterion | Ability to explain your code during evaluation |

---

## 3. Critical Divergences: Assignment vs. Current Duolingo Production

1. **Hearts vs. Energy:** Current Duolingo has experimented with or rolled out an "Energy" battery system in newer versions (`[DOCUMENTED]` via Duolingo Help Center), whereas the assignment explicitly requires **Hearts** ("Hearts: lose one on a wrong answer; lesson end/failure handled", "Hearts regeneration over time or via a mocked 'practice/refill'"). **Decision:** Implement the classic **5-Heart system** per assignment spec, while documenting Duolingo's Energy shift in `08-gamification.md`.
2. **Authentication:** Official Duolingo gates full profile/leaderboards/persistent paths behind account registration, whereas the assignment permits assuming a **default logged-in learner** (`REQ-MOCK-05`) while still persisting progress per user in SQLite (`REQ-GAME-05`).
3. **Crowns & Progress Rings vs. Linear Path:** Duolingo transitioned from its legacy Crown-based Skill Tree (2018–2022) to the linear Learning Path (Nov 2022–present), which displays circular unit/lesson nodes with concentric progress rings and legendary gold states. The assignment references both ("A visual path/tree of units and skills with lock/unlock progression" and "Progress rings/crowns per skill"). **Decision:** Adopt the modern linear zigzag **Learning Path** visual architecture (for exact modern Duolingo UI parity) while integrating **concentric progress rings** and optional **Crown/Mastery badges** per unit/skill to satisfy both phrasing details cleanly.
