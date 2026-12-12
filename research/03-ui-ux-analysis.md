# Complete UI/UX Audit

**Observation Date:** 2026-12-12  
**Visual Evidence:** [screenshots/](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots)  

---

## 1. Page-by-Page Layout, Component Hierarchy & Interactions

### 1.1 Main AppShell (`/learn`, `/leaderboard`, `/quests`, `/shop`, `/profile`, `/settings`)
- **Desktop (`>= 1054px`) `[DOCUMENTED]` / `[VERIFIED]`:** 3-column layout:
  - **Left Sidebar (`256px` sticky):** Lowercase green `duolingo` wordmark (`Feather Bold`) + 6 uppercase nav pills (`LEARN`, `LEADERBOARDS`, `QUESTS`, `SHOP`, `PROFILE`, `MORE`). Active item uses rounded `12px` border (`#84D8FF` / `#49C0F8`) and tinted background (`#DDF4FF` light / `#202F36` dark).
  - **Main Column (`flex-grow`, centered `600px` content lane inside `max-width: 1056px`):** Scrollable path, leaderboard rows, or profile cards.
  - **Right Stats Rail (`368px` sticky):** Top status strip (Spanish Flag, Streak Flame, Gems, Hearts) + stacked `border: 2px solid` rounded cards (`border-radius: 16px`, `padding: 16px–20px`) for Leaderboard unlock/status, Daily Quests progress bar (`10/10`), and Promo/Profile card.
- **Tablet (`768px–1053px`) `[PROPOSED]`:** Left sidebar collapses to `80px` icon-only rail; Right stats bar moves to a compact horizontal header above the center column.
- **Mobile (`< 768px`) `[PROPOSED]`:** Top sticky stats strip + full-width center column + fixed `64px` bottom tab bar (`Learn`, `Leaderboard`, `Quests`, `Shop`, `Profile`).

### 1.2 Learning Path (`/learn`) — [learn-path-desktop.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/learning-path/learn-path-desktop.png) & [learn-node-popover.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/learning-path/learn-node-popover.png)
- **Unit Banner:** Full-width rounded header (`border-radius: 16px`, `padding: 16px 20px`), unit micro-title (`SECTION 1, UNIT 1`), bold title (`Order at a café`), and right-aligned `"GUIDEBOOK"` tactile button.
- **Lesson Nodes:** `70×65px` 3D circular buttons along a sinusoidal vertical track (`offsetX` cycle `[0, -44, -68, -44, 0, 44, 68, 44]`). Active node shows a concentric green progress ring + `"START"` bubble; clicking opens an anchored `popover` in the unit's accent color with upward caret, `"Lesson X of Y"`, and white 3D `"START +15 XP"` button.

### 1.3 Lesson Player (`/lesson`) — [multiple-choice-image.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/exercises/multiple-choice-image.png), [match-pairs.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/exercises/match-pairs.png), [word-bank-selected.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/exercises/word-bank-selected.png)
- **Distraction-Free Canvas:** No left/right sidebars. Centered `max-width: 1000px` shell with `600px` inner exercise column.
- **Top Bar (`height: 32px`):** `18×18px` close `X` icon → `16px`-tall progress bar (`3px` inner shine, `--color-owl` green shifting to `--color-bee` yellow on combos) → heart SVG + numeric counter (`5` → `4`).
- **Exercise States:**
  - *Image Choice (`194.66×253.6px`)* & *Assist Row (`600×59.6px`)*: `2px` border, `4px` bottom lip, square `[1]–[4]` keyboard badge. Selected state highlights border & label in Macaw blue (`#1CB0F6` / `#49C0F8`).
  - *Match Pairs (`255×51.45px`)*: Two 5-row columns with `[1]–[5]` and `[6]–[0]` keyboard badges.
  - *Word Bank (`51.45px` tall chips)*: Two horizontal guide lines above a centered pool; moving a chip leaves an empty rounded gray placeholder in the pool (`word-bank-selected.png`).
- **Footer & Feedback Bar (`140px` tall):**
  - *Idle:* Outlined `"SKIP"` (`150×50px`) on left, disabled gray `"CHECK"` (`150×50px`) on right; when ready, `"CHECK"` shifts up `4px` (`y=600.6 → 596.6`) with green 3D lip.
  - *Correct (`feedback-correct.png`):* Tinted surface (`#D7FFB8` light / `#202F36` dark), circular green checkmark badge, `"Awesome!"`, and green `"CONTINUE"` button.
  - *Incorrect (`feedback-incorrect.png`):* Tinted surface (`#FFDFE0` light / `#202F36` dark), circular red `X` badge, `"Correct solution:"` + expected text, and red `"CONTINUE"` button.

### 1.4 Completion, Out-of-Hearts, Leaderboard, Profile & Settings
- **Lesson Complete ([lesson-complete-stats.png](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/screenshots/lessons/lesson-complete-stats.png)):** Centered celebration banner, 2–3 stat tiles (`Total XP`, `Accuracy %`, `Time/Streak`), followed by streak & daily goal celebration.
- **Out-of-Hearts Modal (`[PROPOSED]`):** Triggered at `0` hearts; offers `"Practice to earn a heart"`, mocked `"Refill with Gems"`, or `"End Lesson"`.
- **Leaderboard, Profile, Shop & Settings (`[PROPOSED]`):** Preserve identical 3-column AppShell, `2px` bordered `16px` radius cards, 3D tactile buttons, empty/loading skeleton states, and keyboard-accessible focus rings (`outline: 2px solid #1CB0F6`).
