# Design System Extraction

**Sources:** `[VERIFIED]` `duolingo.com` `<html>` CSS custom properties & `boundingBox()` measurements • `[VERIFIED]` `blog.duolingo.com/assets/css/screen.css` `@font-face` rules • `[DOCUMENTED]` official brand color/illustration rules.  
**Token Files:** [colors.json](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/colors.json) • [typography.json](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/typography.json) • [spacing.json](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/spacing.json) • [components.json](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/components.json) • [theme.css](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/theme.css)

---

## 1. Color System (Light & Dark Pairs Verified from `duolingo.com`)

| Token | Light Mode (Primary) | Dark Mode (Verified Active) | Role | Verification |
|---|---|---|---|---|
| `--color-snow` | `#FFFFFF` (`255,255,255`) | `#131F24` (`19,31,36`) | Primary canvas background | `[VERIFIED]` |
| `--color-polar` | `#F7F7F7` (`247,247,247`) | `#202F36` (`32,47,54`) | Elevated cards, feedback banner (dark), inputs | `[VERIFIED]` (dark) / `[INFERRED]` (light) |
| `--color-swan` | `#E5E5E5` (`229,229,229`) | `#37464F` (`55,70,79`) | Borders, dividers, disabled buttons | `[VERIFIED]` |
| `--color-hare` | `#AFAFAF` (`175,175,175`) | `#52656D` (`82,101,109`) | Muted labels, shortcut badges | `[DOCUMENTED]` / `[VERIFIED]` |
| `--color-black-text` | `#3C3C3C` (`60,60,60`) | `#F1F7FB` (`241,247,251`) | Primary headings & text | `[VERIFIED]` |
| `--color-eel` | `#4B4B4B` (`75,75,75`) | `#F1F7FB` (`241,247,251`) | Body text | `[DOCUMENTED]` / `[VERIFIED]` |
| `--color-owl` | `#58CC02` (`88,204,2`) | `#93D333` (`147,211,51`) | Feather Green CTA, Unit 1, progress bar | `[VERIFIED]` |
| `--color-tree-frog` | `#58A700` (`88,167,0`) | `#79B933` (`121,185,51`) | 3D button lip shadow & correct accent | `[VERIFIED]` |
| `--color-macaw` | `#1CB0F6` (`28,176,246`) | `#49C0F8` (`73,192,248`) | Selected state, links, gems, secondary CTA | `[VERIFIED]` |
| `--color-whale` | `#1899D6` (`24,153,214`) | `#1899D6` | Macaw 3D lip shadow | `[VERIFIED]` |
| `--color-cardinal` | `#FF4B4B` (`255,75,75`) | `#EE5555` (`238,85,85`) | Hearts & error states | `[VERIFIED]` |
| `--color-fire-ant` | `#EA2B2B` (`234,43,43`) | `#D84848` (`216,72,72`) | Error lip shadow & headings | `[VERIFIED]` |
| `--color-bee` | `#FFC700` (`255,199,0`) | `#FFC700` | XP, crowns, combo progress bar | `[VERIFIED]` |
| `--color-fox` | `#FF9600` (`255,150,0`) | `#FFAB33` (`255,171,51`) | Streak flame | `[DOCUMENTED]` / `[VERIFIED]` |
| `--color-beetle` | `#CE82FF` (`206,130,255`) | `#CE82FF` | NEW WORD badge, Unit 2, Super | `[VERIFIED]` |

---

## 2. Typography

- **Observed Production Faces (`[VERIFIED]` via `blog.duolingo.com/assets/css/screen.css`):**
  - `"duolingo-sans"` (`DuolingoSansVF.woff2`, weights `100–900`, normal & italic) — primary UI & prompt copy.
  - `"Feather"` (`Feather-Bold.woff2`, bold) — lowercase brand wordmark and display headings.
  - Legacy/Brand documented: `"DIN Next Rounded"` (`[DOCUMENTED]`).
- **Licensed Open-Source Web Fallbacks (`[PROPOSED]`):**
  - Display: **`Fredoka`** (Google Fonts, 600–700)
  - Body & UI: **`Nunito`** (Google Fonts, 500–800) — shares the rounded terminal geometry of DIN Round / Duolingo Sans.
- **Measured Dimensions (`[VERIFIED]`):**
  - Landing `<h1>`: `480×88px` (~32px/44px, 2 lines)
  - Exercise prompt `h1[data-test="challenge-header"]`: `600×40px` (~28px/40px)
  - Option label: `17px` (`font-weight: 600–700`)

---

## 3. Tactile 3D Component Rules

- **Signature 3D Press Mechanics (`[VERIFIED]`):** Enabled buttons stand `4px` taller in visual shadow (`border-bottom: 4px solid var(--color-tree-frog)`) and translate downward `4px` (`y=600.6 → 596.6` observed between disabled and enabled Check button states, and `translateY(4px)` on `:active`).
- **Tailwind Theme Integration (`[PROPOSED]`):** Map `--color-*` RGB triplets in `globals.css` (`rgb(var(--color-owl) / <alpha-value>)`) so Tailwind utilities (`bg-owl`, `border-swan`, `text-eel`) automatically adapt between Light Mode (default) and Dark Mode (`.dark` class toggle).
