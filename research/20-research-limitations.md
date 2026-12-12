# Research Limitations & Gaps

**Observation Date:** 2026-12-12  

---

## 1. Access, Sandbox, and Tooling Limitations

1. **Profile & Settings Login Gate (`[VERIFIED]`):**
   - Direct navigation to `https://www.duolingo.com/profile` returned `404` (`errors/404.html`), while clicking the left-rail `"Profile"` link (`href="/learn?sign-up"`) opened the mandatory account creation / login modal (`"How old are you?"`, `"Login"`, Google/Apple/reCAPTCHA Enterprise).
   - Consequently, authenticated learner Profile, Achievements, and Settings screens on `duolingo.com` were not inspected live; their layouts in `03-ui-ux-analysis.md` and `12-frontend-architecture.md` are marked `[PROPOSED]` based on Duolingo's design system and public documentation.
2. **Leaderboard, Quests & Shop Guest Snapshot (`[VERIFIED]`):**
   - In guest mode on `/learn`, the right sidebar explicitly noted `"Unlock Leaderboards! Complete 2 more lessons to start competing"`. Navigating directly to `/leaderboard`, `/quests`, and `/shop` during the ~1.8s inspection window showed loading/empty containers.
3. **Browser Sandbox `evaluate` Restriction (`[VERIFIED]`):**
   - `page.evaluate` / `getComputedStyle()` / `document.fonts` JS execution was disabled by the browser sandbox policy. All exact color hexes/RGB triplets, dimensions, and font faces were instead verified via `<html>` inline custom properties, DOM `class`/`data-test` inspection, Playwright `boundingBox()`, and `blog.duolingo.com/assets/css/screen.css` `@font-face` extraction.
4. **Legacy `design.duolingo.com` Redirect (`[VERIFIED]`):**
   - `https://design.duolingo.com/` and its subpaths (`/identity`, `/identity/color`, `/identity/typography`, `/writing`) now redirect to `https://blog.duolingo.com/hub/design/`. Historical color/illustration specifications were supplemented via `search_web` (`[DOCUMENTED]`) and cross-verified against live `<html>` CSS variables on `duolingo.com`.
5. **Exercise Types Not Encountered in Guest Lessons 1–2:**
   - Guest Lesson 1 and early Lesson 2 surfaced Picture Multiple Choice (`select`), Assist Multiple Choice (`assist`), Match Pairs (`match`), and Word Bank Translation (`translate`). Free-text `type_answer` and inline `fill_in_blank` exercises (commonly surfaced in higher lessons or desktop typing mode) are designed from `[DOCUMENTED]` web behavior and `[PROPOSED]` UI tokens.
6. **Private Backend & Schema:**
   - Duolingo's production APIs and internal SQL/NoSQL schemas are proprietary (`[UNVERIFIED]`). Our SQLite schema (`10-database-design.md`) and FastAPI architecture (`11-backend-architecture.md`) are 100% original work tailored to the assignment.
