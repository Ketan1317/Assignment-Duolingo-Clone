# Learning Path Reverse Engineering

**Classification Legend:** `[DOCUMENTED]` Official blog/help • `[VERIFIED]` Live browser observation • `[INFERRED]` Observable behavior • `[PROPOSED]` Implementation design  

---

## 1. Curriculum Hierarchy (`[DOCUMENTED]`)

Duolingo replaced its legacy open-choice "Skill Tree" with a guided linear **Learning Path** (May–Nov 2022) to reduce choice paralysis and weave spaced repetition, Stories, and Guidebooks directly into one continuous vertical track (`blog.duolingo.com/introducing-the-new-duolingo-learning-path/`):

```text
Course (Spanish from English)
 └── Section (e.g., Section 1: Rookie)
      └── Unit (Colored Banner + Subtitle + Guidebook button)
           └── Skill (Thematic concept cluster; 2 lessons per skill in our seeded MVP)
                └── Lesson Node (Circular 3D tactile node on zigzag track)
```

---

## 2. Visual Node Types & States (`[DOCUMENTED]` / `[PROPOSED]`)

| Node State | Visual Appearance | Progress Indicator | Interaction |
|---|---|---|---|
| **Completed** | Gold/Green (`#FFC800` or `#58CC02`) 3D circle with white checkmark or crown icon | Full ring (`100%`) + Crown badge (`1` crown) | Click opens popover: `"Practice +10 XP"` (replayable anytime) |
| **Available (Current)** | Unit accent color (`#58CC02` / `#CE82FF` / `#00CD9C`), subtle pulse + concentric **SVG Progress Ring** (`25%–75%` around outer track) | Floating bouncing `"START"` pill tooltip directly above the active node | Click opens popover: Lesson title, `"Lesson X of Y"`, `"START +15 XP"` button |
| **Locked** | Neutral light gray (`#E5E5E5`) top face, `#B7B7B7` 3D bottom lip, `#AFAFAF` star/lock icon | Empty/muted ring | Click opens subtle shake + `"Complete all levels above to unlock!"` tooltip |
| **Practice / Chest / Legendary (Optional Polish)** | Chest node (`#FFC800`) or Trophy/Legendary (`#CE82FF` / Gold) | Crown / Trophy icon | Standard lesson flow or bonus XP chest |

---

## 3. Dynamic Zigzag Node Positioning (`[PROPOSED]`)

Instead of hardcoding pixel coordinates per node, we map each lesson's sequential `globalIndex` (`0, 1, 2, ...`) through a periodic sinusoidal offset array that mirrors Duolingo's smooth S-curve winding path:

```tsx
const ZIGZAG_OFFSETS = [0, -44, -68, -44, 0, 44, 68, 44]; // pixels along X-axis

export function getNodeOffsetX(indexInUnit: number): number {
  return ZIGZAG_OFFSETS[indexInUnit % ZIGZAG_OFFSETS.length];
}
```

- **Why array modulo instead of raw `Math.sin()`?** Gives crisp, symmetrical alignment at peaks (`±68px`) and center (`0px`), identical on desktop and narrow mobile viewports (`375px` safe).
- **Automatic Scrolling (`[PROPOSED]`):** On initial `/learn` mount, a `useEffect` locates the active (`status === 'available'`) node via `data-active-node="true"` and calls `scrollIntoView({ behavior: 'smooth', block: 'center' })` once.
- **Sticky Unit Header:** Each Unit renders a colored banner (`border-radius: 16px`, `padding: 16px 20px`) displaying `UNIT X` in uppercase `700` micro-text, unit subtitle, and a right-aligned **"GUIDEBOOK"** pill button (`border: 2px solid rgba(0,0,0,0.2)`, `border-bottom: 4px solid rgba(0,0,0,0.2)`) that opens a concise grammar/phrase sheet modal.

---

## 4. Progression Rules (`[PROPOSED]`)

See [progression-flow.mmd](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/diagrams/progression-flow.mmd).

1. **Strict Sequential Unlocking:** Only Lesson `global_order = 1` starts `available` for a brand-new user (seeded Alex starts with Lessons `1` & `2` `completed`, Lesson `3` `available`, Lessons `4–12` `locked`).
2. **Completion Unlock:** Completing an `available` lesson transitions it to `completed` and flips `global_order + 1` from `locked` → `available` inside the same backend SQLite transaction.
3. **Replaying Completed Lessons:** Allowed without deducting unlock progress; awards `+10 XP` practice credit and contributes to Daily XP / Streak.

---

## 5. Learning Path Component Hierarchy

```text
LearningPathPage (/learn)
 ├── CourseHeaderPill (Spanish Flag + "Section 1: Rookie")
 └── UnitSection (mapped over units[])
      ├── UnitBanner (title, subtitle, themeColor, GuidebookModal trigger)
      └── ZigzagNodeColumn (centered flex column, gap: 20px)
           └── LessonNodeItem (translateX(offsetX))
                ├── ActiveStartBubble ("START" bouncing tooltip if active)
                ├── ProgressRingSVG (circular SVG arc around button)
                ├── TactileNodeButton (70x65px oval 3D button)
                └── NodePopover (anchored card with Title, XP, Start/Practice CTA)
```
