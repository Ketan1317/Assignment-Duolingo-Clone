# References & Official Sources

**Research Date:** 2026-12-12  

## 1. Official Duolingo Properties Inspected Live
1. **Duolingo Web Application:** `https://www.duolingo.com/`, `/register`, `/welcome`, `/lesson`, `/learn`, `/leaderboard`, `/quests`, `/shop` — Inspected directly via headless Chromium (`1440×900`), DOM `boundingBox()` measurements, `<html>` `--color-*` RGB tokens, and non-sensitive network logs.
2. **Duolingo Design Blog (`https://design.duolingo.com/` → `https://blog.duolingo.com/hub/design/`):** Inspected live; extracted `@font-face` declarations (`duolingo-sans`, `Feather`, `GenSenRounded`) from `https://blog.duolingo.com/assets/css/screen.css`.
3. **Duolingo Public CDN Assets Observed (Reference Only — Not Redistributed):**
   - `https://d35aaqx5ub95lt.cloudfront.net/images/splash/f92d5f2f7d56636846861c458c0d0b6c.svg` (Wordmark)
   - `https://d35aaqx5ub95lt.cloudfront.net/images/hearts/7631e3ee734dd4fe7792626b59457fa4.svg` (Heart icon)
   - `https://d35aaqx5ub95lt.cloudfront.net/images/df223d5b9feb8017b323ed21103eb5ac.svg` (Quit `X` icon)

## 2. Official Duolingo Documentation & Engineering Blogs
4. **Duolingo Blog (`https://blog.duolingo.com/`):**
   - *Introducing the new Duolingo learning path* (May 2022)
   - *4 Learnings from Duolingo Efficacy Studies*
   - *New mini-units make intermediate learning more engaging and effective*
   - *Elevating craft: How we refreshed our core tabs* (`blog.duolingo.com/core-tabs-redesign/`)
   - Engineering articles on frontend prediction / optimistic updates, database locking & optimistic locking, Aurora I/O-optimized instances, and Data Refinery.
5. **Duolingo Help Center (`https://support.duolingo.com/` / `https://www.duolingo.com/help`):** Documentation for Hearts vs. Energy, Streaks, Streak Freezes, XP Boosts, Weekly Leagues, Daily Quests, and Friends Quests.

## 3. Hosting & Assignment References
6. **Railway Docs (`railway.com`):** Persistent Volumes (`0.5 GB` free/trial limit; `~$0.15/GB/mo` paid) for SQLite persistence.
7. **Render Docs (`render.com`):** Free tier ephemeral filesystem warning; Persistent Disks require paid Starter tier (`$7/mo + $0.25/GB/mo`).
8. **Assignment Specification:** [Assignment Duolingo Clone.docx](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/Assignment%20Duolingo%20Clone.docx)
