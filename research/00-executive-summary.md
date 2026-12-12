# Executive Summary — Duolingo Web App Research & Architecture Blueprint

**Research Completed:** 2026-12-12  
**Deliverable Scope:** Comprehensive product audit, UI/UX & design token extraction, architectural blueprint, database schema, API specification, seed plan, and 24-hour implementation roadmap in `research/`.  
**Status:** Ready for engineering review and approval prior to writing application code.

---

## 1. Research Coverage Summary

- **Assignment Extraction ([01-assignment-requirements.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/01-assignment-requirements.md)):** Parsed all sections of [Assignment Duolingo Clone.docx](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/Assignment%20Duolingo%20Clone.docx) into Mandatory, Optional, Mocked/Placeholder, Submission, and Evaluation Criteria, mapped end-to-end in [18-requirement-traceability.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/18-requirement-traceability.md).
- **Live Duolingo Inspection ([02-product-audit.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/02-product-audit.md), [03-ui-ux-analysis.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/03-ui-ux-analysis.md), [04-design-system.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/04-design-system.md)):** Inspected `duolingo.com` landing page, `design.duolingo.com` (redirects to `blog.duolingo.com/hub/design/`), unauthenticated Spanish onboarding, Lesson 1 & Lesson 2 interactive flows, Lesson Complete sequence, and the `/learn` guest learning path. Organized **21 screenshots** across `research/screenshots/`.
- **Design Tokens (`research/design-tokens/`):** Extracted exact `--color-*` RGB triplets (both Light and Dark modes), component bounding boxes (`50px` 3D buttons with `4px` press depth, `70×65px` path nodes, `16px` progress bar with `3px` shine, `140px` feedback banners), and `@font-face` observations (`duolingo-sans`, `Feather`, mapped to `Nunito` + `Fredoka`).
- **System Blueprint ([10-database-design.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/10-database-design.md), [11-backend-architecture.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/11-backend-architecture.md), [12-frontend-architecture.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/12-frontend-architecture.md)):** Designed a clean 12-table SQLite schema, FastAPI modular monolith with idempotent server-authoritative validation, and Next.js App Router + TypeScript + Tailwind + Motion + TanStack Query + Zustand frontend.

---

## 2. Key Divergences & Architectural Decisions Requiring Approval

1. **Hearts vs. Energy:** Official Duolingo documents a newer Energy battery mechanic alongside Hearts, while live guest lessons still used 5 Hearts (`5 → 4` verified) and the assignment explicitly specifies Hearts. **Proposal:** Implement the **5-Heart system** with 30-min lazy regeneration + `/lesson/practice` refill + mocked gem refill.
2. **Default Theme (Light vs. Dark Mode):** Live `duolingo.com` rendered in Dark Mode (`#131F24` Snow) while also exposing Light Mode (`#FFFFFF` Snow, `#58CC02` Feather Green) tokens. **Proposal:** Default to iconic **Light Mode** (`#FFFFFF` + `#58CC02`) for immediate brand recognition, with a 1-click **Dark Mode toggle** (satisfying bonus `REQ-OPT-05`) using the exact verified dark `--color-*` palette.
3. **Seeded Spanish Curriculum Scale:** **1 course** (`es-en`), **3 units**, **6 skills**, **12 lessons**, **60 exercises** (12 of each of the 5 mandatory types), plus **Alex Rivera** pre-seeded at `340 XP`, `5-day streak`, `45/50 Daily XP`, `4/5 Hearts`, and **9 Silver League rivals** so evaluators immediately see Completed, Available, and Locked states.
4. **Deployment Target:** **Vercel** (`frontend/`) + **Railway with a mounted `/data` Volume** (`backend/` + SQLite WAL mode), avoiding Render's free tier where ephemeral disks wipe SQLite on redeploy.
5. **Evaluator Streak Testability:** Include a subtle `"Simulate Next Day"` developer control inside `/settings` (`POST /api/dev/simulate-day`) so evaluators can test multi-day streak increments in seconds.

---

## 3. Research Artifacts Index

- Requirements & Traceability: [01-assignment-requirements.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/01-assignment-requirements.md), [18-requirement-traceability.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/18-requirement-traceability.md)
- Product, UI/UX & Design System: [02-product-audit.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/02-product-audit.md), [03-ui-ux-analysis.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/03-ui-ux-analysis.md), [04-design-system.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/04-design-system.md), [theme.css](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/design-tokens/theme.css)
- Core Loops & Gamification: [05-learning-path.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/05-learning-path.md), [06-lesson-engine.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/06-lesson-engine.md), [07-exercise-types.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/07-exercise-types.md), [08-gamification.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/08-gamification.md)
- Engineering, Data, Testing & Deployment: [09-network-api-analysis.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/09-network-api-analysis.md), [10-database-design.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/10-database-design.md), [11-backend-architecture.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/11-backend-architecture.md), [12-frontend-architecture.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/12-frontend-architecture.md), [13-asset-inventory.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/13-asset-inventory.md), [14-seed-data.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/14-seed-data.md), [15-testing-strategy.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/15-testing-strategy.md), [16-deployment.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/16-deployment.md), [17-implementation-roadmap.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/17-implementation-roadmap.md)
- Limitations & References: [19-references.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/19-references.md), [20-research-limitations.md](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/20-research-limitations.md)
- Mermaid Diagrams: `research/diagrams/{architecture,database-erd,lesson-flow,progression-flow,gamification-flow}.mmd`
