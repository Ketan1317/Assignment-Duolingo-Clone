# Frontend Architecture (Next.js App Router + TypeScript)

**Classification:** `[PROPOSED]`  
**Stack:** Next.js 15 (App Router) • TypeScript (strict) • Tailwind CSS • Motion (`motion/react`) • TanStack Query v5 • Zustand • Lucide React + Custom Duolingo-style SVGs  

---

## 1. Route Hierarchy (`frontend/src/app/`)

```text
app/
├── layout.tsx                   # Root layout: Nunito/Fredoka Google Fonts, QueryProvider, ToastContainer
├── page.tsx                     # Redirects to /learn (or landing hero with "Continue Learning")
├── (main)/                      # Shared AppShell (Left Sidebar + Center Feed + Right Stats Rail)
│   ├── layout.tsx               # Responsive 3-column desktop / 2-col tablet / bottom-nav mobile
│   ├── learn/page.tsx           # Learning Path (Units, Skills, Zigzag Lesson Nodes, Unit Header)
│   ├── leaderboard/page.tsx     # Silver League weekly rankings + promotion/demotion zones
│   ├── quests/page.tsx          # Daily XP Goal & Daily Quests tracker
│   ├── shop/page.tsx            # Hearts refill (gems) + Super Duolingo "Coming Soon" placeholder
│   ├── profile/page.tsx         # Learner stats, 7-day XP chart, Streak card, Achievements grid
│   └── settings/page.tsx        # Daily goal selector, sound toggle, simulated day tester, placeholders
└── lesson/
    ├── [lessonId]/page.tsx      # Distraction-free full-screen Lesson Player (no sidebar)
    └── practice/page.tsx        # Practice-to-earn-hearts session player
```

---

## 2. State Management Separation

| Layer | Technology | What Lives Here | Why |
|---|---|---|---|
| **Server State** | **TanStack Query v5** | `/api/me`, `/api/course/path`, `/api/leaderboard`, `/api/profile` | Automatic caching, background refetching, `invalidateQueries(['me', 'path', 'leaderboard', 'profile'])` on lesson completion. |
| **Global Client UI State** | **Zustand** | Sound effects toggle, active toast notifications, Out-of-Hearts modal trigger, active lesson session metadata (`sessionId` synced to `sessionStorage`) | Avoids prop-drilling modals/toasts across routes without duplicating server truth. |
| **Local Component State** | `useState` / `useReducer` | Selected MC option, ordered Word Bank tile IDs, Match Pairs left/right selection + matched IDs, Type-the-Answer text input, active feedback state (`idle \| submitting \| correct \| incorrect`), retry queue | Ephemeral interaction state belonging strictly to the active exercise card. |

---

## 3. Component Hierarchy

### 3.1 AppShell (`(main)/layout.tsx`)
- `LeftSidebar` (`256px` desktop, `80px` icon-only tablet, hidden on mobile replaced by `BottomTabBar`):
  - Duolingo-inspired wordmark + owl mascot badge
  - Nav items: **Learn**, **Leaderboards**, **Quests**, **Shop**, **Profile**, **Settings**
- `MainContent` (`max-width: 600px` centered inside flex column)
- `RightSidebar` (`368px` desktop, hidden on tablet/mobile where `TopStatsBar` renders instead):
  - `TopStatsBar`: Language flag (`ES`), Streak flame + count, Gems + count, Hearts + count (with countdown tooltip if `< 5`)
  - `LeagueStatusCard`: Current rank in Silver League + CTA to `/leaderboard`
  - `DailyGoalCard`: Progress bar (`45 / 50 XP`) + Chest milestone icon
  - `SuperPromoCard`: Playful "Super Duolingo — Coming Soon" placeholder card

### 3.2 Learning Path (`components/path/`)
- `UnitBanner`: Sticky/colored header (`#58CC02`, `#CE82FF`, `#00CD9C`) with Unit title, subtitle, and "Guidebook" popover button.
- `ZigzagPath`: Maps ordered `lessons` dynamically using a pure sinusoidal offset helper:
  ```ts
  // Dynamic horizontal zigzag without hardcoding positions
  const PATH_OFFSETS_PX = [0, -45, -70, -45, 0, 45, 70, 45];
  const offsetX = PATH_OFFSETS_PX[globalIndex % PATH_OFFSETS_PX.length];
  ```
- `LessonNode`: 70×65px 3D tactile circular/oval button (`border-bottom: 6px` shadow) with:
  - SVG `ProgressRing` around available/in-progress nodes
  - Floating bouncing `"START"` tooltip pill on the active node
  - States: `completed` (gold/green + checkmark/crown), `available` (unit accent color + star icon), `locked` (`#E5E5E5` + grey icon)
  - `NodePopover`: Clickable popover showing lesson title, XP reward (`+15 XP`), and `"START +15 XP"` / `"PRACTICE"` button.

### 3.3 Reusable Lesson Engine (`components/lesson/`)
- `LessonShell`:
  - `LessonHeader`: Close (`X`) button (opens quit confirmation modal), animated `LessonProgressBar` (with shine highlight), and `HeartsDisplay` (animated heart break on mistake).
  - `ExerciseHost`: Polymorphic switcher rendering the exact exercise component from a single `Exercise` union type, sharing one `onAnswerChange(payload)` contract.
  - `LessonFooter` / `FeedbackBanner`:
    - `idle`: `"SKIP"` (or `"CANT LISTEN NOW"` placeholder) + disabled/active `"CHECK"` 3D tactile button.
    - `correct`: Slides up `#D7FFB8` banner with `#58A700` checkmark badge, `"Nicely done!"` / `"Great job!"`, and `"CONTINUE"` button.
    - `incorrect`: Slides up `#FFDFE0` banner with `#EA2B2B` X badge, `"Correct solution:"` + expected answer, and `"GOT IT"` button.
  - `LessonCompleteModal`: Celebratory animation, `+XP` counter, Accuracy %, Streak status, Daily Goal progress bar, and `"CONTINUE"` back to `/learn`.
  - `OutOfHeartsModal`: Explains 0 hearts left, offers `"Practice to earn a heart"` (routes to `/lesson/practice`) or `"End session"`.

---

## 4. Core TypeScript Interfaces (`src/types/lesson.ts`)

```ts
export type ExerciseType =
  | 'multiple_choice'
  | 'word_bank'
  | 'match_pairs'
  | 'fill_in_blank'
  | 'type_answer';

export interface ExerciseOption {
  id: number;
  text: string;
  side?: 'left' | 'right' | null;
  icon_hint?: string | null;
}

export interface Exercise {
  id: number;
  order_index: number;
  exercise_type: ExerciseType;
  prompt_instruction: string;
  prompt_text: string;
  prompt_audio_text?: string | null;
  hint_text?: string | null;
  options: ExerciseOption[];
}

export type AnswerPayload =
  | { type: 'multiple_choice'; option_id: number }
  | { type: 'fill_in_blank'; option_id: number }
  | { type: 'word_bank'; option_ids: number[]; tokens: string[] }
  | { type: 'match_pairs'; pairs: Array<{ left_id: number; right_id: number }> }
  | { type: 'type_answer'; text: string };
```

---

## 5. Animation & Keyboard Strategy

- **Motion (`motion/react`):**
  - Feedback bar slide-up (`y: 40 -> 0`, `duration: 0.18s`, `easeOut`)
  - Tactile 3D button press (`translateY(4px)` + shadow reduction)
  - Progress bar spring width transition + subtle shine bar
  - Heart shake + pop when losing a heart
  - Lesson Complete XP count-up & confetti/mascot bounce
- **Keyboard Shortcuts:**
  - `1`–`4` selects Multiple Choice / Fill-in-Blank cards
  - `Enter` submits `"CHECK"` when an answer is ready, or advances `"CONTINUE"` when feedback banner is open
  - `Escape` triggers close-lesson confirmation
