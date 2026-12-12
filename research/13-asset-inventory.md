# Assets and Illustrations Audit

**Observation Date:** 2026-12-12  
**Licensing Rule:** Publicly accessible URLs in Duolingo's DOM/CDN are **proprietary assets** (`© Duolingo, Inc.`). They MUST NOT be downloaded, hotlinked, or redistributed in the clone. Only custom-authored SVGs, MIT-licensed icon packs (`lucide-react`), or Web Audio / Web Speech API synthesized audio should ship in `frontend/`.

---

## 1. Duolingo Illustration System (`[DOCUMENTED]` via `design.duolingo.com`)

- **Geometric Construction:** Characters (Duo the Owl, Lily, Zari, Junior, Eddy, Oscar, Bea, Lin, Vikram, Falstaff) and UI badges are built on strict geometric primitives—wholes, halves, and quarters of circles, rectangles, and rounded triangles.
- **Flat + Subtle Highlight Layering:** Minimal gradients, high-saturation flat fills (`#58CC02`, `#1CB0F6`, `#FFC800`, `#FF4B4B`, `#CE82FF`), bold rounded silhouettes, zero drop-shadow blur.
- **Animation Format:** Official Duolingo web/mobile heavily uses **Lottie / Rive** vector state machines for character reactions (e.g., jumping Duo on correct answer, sad Duo on mistake, celebrating characters on lesson completion). In our clone, **Motion (`motion/react`)** animating layered inline `<svg>` components provides zero-dependency, crisp, 60fps parity.

---

## 2. Asset Inventory & Replacement Plan

| Asset | Source / Format in Duolingo | Approx. Dimensions | Usage | Licensing Status | Proposed Original Replacement |
|---|---|---|---|---|---|
| **Duo Mascot & Characters** | Proprietary SVG / Rive / Lottie (`d35aaqx5ub95lt.cloudfront.net`) | `100×100` to `240×240` | Onboarding, exercise speech-bubble companions, Lesson Complete celebration, Out-of-Hearts modal | **Proprietary (Do Not Reuse)** | Custom original geometric owl & learner companion SVGs (`<DuoMascot mood="happy\|thinking\|sad\|celebrate" />`) built with geometric primitives + Motion bounce |
| **Navigation Sidebar Icons** | Proprietary multi-color filled vector icons (`Learn`, `Leaderboards`, `Quests`, `Shop`, `Profile`, `More`) | `32×32` px | Left navigation rail & mobile bottom tab bar | **Proprietary (Do Not Reuse)** | Custom crisp multi-tone inline SVGs matching Duolingo's playful rounded icon proportions (Home/Path, Shield/Trophy, Treasure Chest, Storefront, Avatar, Gear) |
| **Course Flags (`ES`, `FR`, etc.)** | Rounded rectangular vector flags | `36×28` px | Top stats bar course switcher & course header | **Proprietary Asset** | Custom rounded SVG Spanish flag (`#AA151B` / `#F1BF00` with `rx="6"`) |
| **Heart Icon (Full & Empty)** | Vector SVG (`#FF4B4B` full, `#E5E5E5` empty) | `24×24`–`28×28` px | Top stats bar, lesson header, Out-of-Hearts modal | **Proprietary Asset** | Custom SVG Heart with inner highlight shine (`#FF7B7B`) + empty gray outline |
| **Streak Flame Icon** | Vector SVG (`#FF9600` active, `#E5E5E5` inactive) | `24×24`–`32×32` px | Top stats bar, profile streak card, completion modal | **Proprietary Asset** | Custom dual-tone SVG Flame (`#FF9600` outer + `#FFC800` inner core) |
| **Gem / Lingot Icon** | Vector hexagon/gem SVG (`#1CB0F6` / `#78C8FF`) | `24×24` px | Top stats bar & mocked Shop | **Proprietary Asset** | Custom faceted SVG Gem (`#1CB0F6` + `#84D8FF` facets) |
| **Lesson Node Icons** | White/gray vector glyphs (Star, Book, Dumbbell, Chest, Trophy, Checkmark) | `28×28`–`36×36` px | Inside `70×65` circular 3D path nodes | **Proprietary Asset** | `lucide-react` (`Star`, `Check`, `Lock`, `BookOpen`, `Dumbbell`, `Trophy`) or custom thick-stroke SVGs |
| **Achievement Badges** | Multi-layer vector shields/medals | `64×80` px | `/profile` achievements list | **Proprietary Asset** | Custom SVG shield/medal components colored by category (`#FFC800`, `#FF9600`, `#58CC02`, `#CE82FF`) |
| **Feedback Sound Effects** | `.mp3` / `.ogg` chimes (correct ding, wrong buzz, lesson fanfare, tile tap) | `< 50 KB` | Immediate audio feedback in lesson player | **Proprietary Audio** | Zero-asset **Web Audio API** synthesizer (`playCorrectChime()`, `playWrongTone()`, `playFanfare()`, `playTilePop()`) respecting user `sound_enabled` toggle |
| **Spanish Exercise Audio** | CDN TTS `.mp3` | Variable | Speaker icon on prompts | **Proprietary Audio** | Optional **Web Speech API** (`window.speechSynthesis` with `es-ES` voice) + graceful visual fallback |
