# Duolingo Web App Clone

An unofficial full-stack assignment that implements the core language-learning loop for an English-to-Spanish course. A learner follows a path, completes interactive lessons, and sees XP, hearts, streaks, and course progress persist in SQLite.

[Hosted demo](https://duolingo.ketangoyal.tech/) · [API health](https://api-duolingo.ketangoyal.tech/health) · [Source repository](https://github.com/Ketan1317/Assignment-Duolingo-Clone)

## Learner experience and assignment coverage

| Assignment area | Status | What the application does |
| --- | --- | --- |
| Learning path | Implemented | `/learn` shows five levels of up to seven chapter tiles each, with locked, available, and completed states, progress rings, crowns, and a stats bar for streak, XP, hearts, and gems. Chapter guidebooks provide grammar and vocabulary. The Start tile resumes or opens the first lesson, and eligible level-entry tiles allow jumping to the opening lesson of a later level. |
| Lesson player | Implemented | Multiple choice, word-bank translation, matching pairs, fill-in-the-blank, and typed answers. The player shows answer feedback and progress, queues mistakes for retry, handles running out of hearts, and supports resume and quit. Completion awards XP and updates lesson and skill progress. |
| Gamification and persistence | Implemented for the demo learner | SQLite stores course progress, hearts, XP, streaks, goals, gems, preferences, and achievements. The dashboard shows the daily XP goal, and `/quests` summarizes activity and challenges. |
| Seed content and profile | Implemented | An idempotent seed creates the Spanish curriculum, a partially progressed learner, and leaderboard rivals. `/profile` shows stats, seven days of XP history, and badges. The avatar editor saves appearance choices. |
| App experience | Implemented | The homepage leads through four welcome questions to the dashboard. The path and lesson screens use animated feedback, mascot art, completion celebrations, modals, and toasts. `/settings` offers learner preferences and theme controls. |
| Audio and pronunciation | Implemented bonus | Browser speech synthesis provides normal and slow Spanish playback. `/sounds` starts a five-prompt listening round. Speaking exercises use microphone capture and a server-side Deepgram integration when configured, with retry and skip options. |
| Achievements and leaderboard | Implemented bonus | Four persistent achievements track XP, streak, chapter completion, and perfect lessons. Weekly leagues rank actual stored XP alongside seeded rivals, with promotion and demotion rules. |
| Timed practice and Legendary | Implemented bonus | `/practice` offers heart recovery and a 60-second XP Blitz. A completed skill can open a Legendary challenge with a trophy and a separate XP award. |
| Responsive layout and dark mode | Implemented bonus | Desktop, tablet, and mobile navigation layouts. Light is the default, with Dark and System options saved in the browser. |
| Accounts, purchases, friends, and other languages | Simplified or placeholders | All clients use the same seeded learner for a given backend. Gems and heart refills use simulated currency. Super, Streak Freeze, social features, and other courses appear as placeholders. |

The welcome questions are a local simulation. Answers stay in memory for that visit and have no effect on placement, the daily XP goal, or stored progress. Direct links to `/learn` still open the dashboard. See the [original assignment](Assignment%20Duolingo%20Clone.docx) for the submission requirements.

## Architecture

```mermaid
flowchart LR
    Web["Browser · Next.js UI"] -->|HTTPS JSON or audio upload| Tunnel["Cloudflare Tunnel"]
    Vercel["Vercel · Next.js hosting"] -->|Pages and assets| Web
    Tunnel --> API["EC2 · FastAPI in Docker Compose"]
    API --> Services["Domain services and answer checkers"]
    Services --> Repos["SQLAlchemy repositories"]
    Repos --> DB[("Persistent SQLite")]
    Services -->|Validated audio| Deepgram["Deepgram"]
```

| Location | Responsibility |
| --- | --- |
| [`frontend/src/app`](frontend/src/app) | Next.js App Router pages, the shared dashboard shell, welcome flow, and lesson entry points. |
| [`frontend/src/features`](frontend/src/features) and [`frontend/src/lib`](frontend/src/lib) | Zod request and response contracts, TanStack Query hooks, typed API errors, the shared HTTP client, and browser audio helpers. A reducer drives the lesson interaction state. |
| [`frontend/src/components`](frontend/src/components), [`frontend/src/stores`](frontend/src/stores), and [`frontend/public`](frontend/public) | React UI and reusable controls, Tailwind CSS styling, Motion and canvas-confetti effects, Zustand UI state, and static artwork. |
| [`backend/app`](backend/app) | FastAPI routers and Pydantic schemas define the HTTP boundary. Request-scoped dependencies supply SQLAlchemy sessions, repositories, the default learner, and a clock. Services coordinate domain rules and transactions. Repositories own queries. |
| [`backend/alembic`](backend/alembic), [`backend/app/seed.py`](backend/app/seed.py), and [`backend/tests`](backend/tests) | Versioned migrations, deterministic demo data, and isolated pytest coverage. |
| [`.github`](.github) and [`frontend/vercel.json`](frontend/vercel.json) | CI routing, deployment scripts, and Vercel build filtering. |

The frontend runs on Node.js 20 in CI and uses Next.js 16, React, and TypeScript. The backend runs on Python 3.13 with FastAPI, Pydantic, SQLAlchemy, Alembic, and SQLite. A single backend service keeps the lesson transaction and deployment model simple.

## Data model and lesson rules

| Tables | Role and invariants |
| --- | --- |
| `courses`, `units`, `skills`, `lessons`, `exercises`, `exercise_options` | Course → chapter → skill → lesson → exercise → option. Ordering constraints keep the curriculum and global lesson sequence stable. |
| `users`, `user_lesson_progress` | Learner stats, preferences, avatar, and one progress row per learner and lesson. The seed designates one default learner. |
| `lesson_sessions`, `exercise_attempts` | Attempt lifecycle and recorded answers. The session and idempotency key identify a retry of the same answer submission. |
| `daily_activity`, `xp_transactions` | Daily XP totals and a reward ledger. Unique session/source entries protect against duplicate XP awards. |
| `achievements`, `user_achievements` | Badge definitions and one unlock record per learner and achievement. |
| `speech_daily_usage`, `learner_speech_daily_usage`, `system_clock_state` | Global and per-learner daily transcription budgets, plus the persisted development clock offset. |

1. **Start or resume.** The backend checks lesson eligibility and hearts, creates or loads a session, and returns exercises without answer keys. The browser can recover the active session after refresh.
2. **Check an answer.** The server dispatches to the checker for the exercise type and returns correctness, feedback, and the current heart count. An answer idempotency key prevents repeating heart loss on a retry. In standard lessons a mistake costs one heart, zero hearts fails the run, and missed exercises return to the queue.
3. **Complete.** The service validates that required exercises are resolved, records XP and daily activity, updates the streak, marks lesson progress, unlocks the next lesson when applicable, and evaluates achievements within the completion transaction. Retrying completion returns the existing receipt. A skill becomes complete when all of its lessons are complete.
4. **Maintain progress.** The five-heart balance regenerates lazily at one heart per 30 minutes by default. A gem refill costs 50. Daily XP targets are 10, 20, 30, or 50. The streak advances once per learner-local calendar day on completion, holds on the same day, and resets to one after a gap.

Standard lessons use their seeded XP reward, typically 15 XP, with a 5 XP perfect bonus. Heart-recovery practice awards 10 base XP and restores one heart up to the cap. Timed practice adds a 10 XP bonus and checks a stored deadline on the server. The listening round awards 10 XP without spending hearts or advancing the course. Legendary awards 40 XP on success and ends on a mistake without spending hearts.

SQLite uses foreign keys, WAL, a busy timeout, and request-scoped connections through SQLAlchemy sessions. The single-writer deployment and lazy regeneration avoid a separate job scheduler. See the [lesson walkthrough](CODE_WALKTHROUGH.md) and [domain constants](backend/app/core/constants.py).

## API

Use the returned `session_id` as `{attempt_id}`. Domain errors use an `error` envelope with a machine-readable `code` and a user-facing `message`. FastAPI serves interactive OpenAPI documentation at `/docs`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Check database access and seeded course availability. |
| GET | `/api/me` | Read learner stats, preferences, and current hearts. |
| PATCH | `/api/me/settings`, `/api/me/avatar` | Update learner settings or avatar. |
| GET | `/api/course/path` | Read the curriculum and learner path state. |
| POST | `/api/lessons/{lesson_id}/attempts` | Start a lesson, including eligible level jumps or Legendary runs. |
| POST | `/api/practice/attempts`, `/api/listening/attempts` | Start practice, timed practice via `?timed=true`, or listening. |
| GET | `/api/attempts/{attempt_id}` | Resume an attempt. |
| POST | `/api/attempts/{attempt_id}/answers` | Check an answer and return authoritative feedback. |
| POST | `/api/attempts/{attempt_id}/complete`, `/api/attempts/{attempt_id}/abandon` | Finalize rewards or close the attempt. |
| POST | `/api/attempts/{attempt_id}/speech/transcribe` | Validate and transcribe an audio upload. |
| POST | `/api/attempts/{attempt_id}/speaking/{exercise_id}/skip` | Skip a speaking exercise when eligible. |
| POST | `/api/hearts/refill` | Refill hearts using simulated gems or the practice flow. |
| GET | `/api/leaderboard`, `/api/profile` | Read paginated league standings or the learner’s profile and achievements. |
| POST | `/api/dev/clock` | Shift or reset the simulated date outside production. |

## Security, integrations, and performance

- **Identity and browser access.** The API resolves the seeded learner on the server. There are no individual accounts or private progress records for demo visitors. Production CORS requires explicit public HTTPS origins and applies to error responses. CORS controls browser access and does not authenticate callers.
- **Request protection.** Pydantic validates API contracts, and Zod validates browser inputs and successful responses. Learner actions are limited to 120 requests per minute per socket peer and 300 per minute globally, in memory. A proxy can make visitors share a peer bucket. The API runs with proxy header parsing disabled.
- **Speaking.** The backend checks the supported container and MIME type, enforces a 256-byte to 2 MiB file range and a 10-second duration limit, and bounds the multipart body. WebM and Ogg duration comes from a bounded FFprobe decode. Other supported formats can use Hachoir metadata or the same probe fallback. The server reserves SQLite-backed quotas before calling Deepgram, with defaults of 15 transcriptions per attempt, 20 per learner per UTC day, and 100 globally per UTC day. Deepgram requests time out after 12 seconds. Provider failures can consume quota.
- **Audio and client state.** Pronunciation uses the browser’s speech synthesis voices. Feedback chimes use Web Audio. Browser capabilities, voice availability, and microphone permission affect audio behavior. TanStack Query shares reads, keeps results briefly fresh, and invalidates affected data after mutations. Personalized API responses use `Cache-Control: no-store`.
- **Rendering and queries.** The welcome flow prefetches the dashboard, and the active path tile prefetches its lesson on focus or hover. Path sections are memoized, reduced-motion preferences limit celebrations, and repository queries batch related curriculum and exercise data. The API compresses eligible responses and logs request IDs and durations.

## Local development

Install Git, Node.js 20 or newer, Python 3.13, and FFmpeg with both `ffmpeg` and `ffprobe` on `PATH`. The media tools are needed for local speech validation and its generated test fixtures. Commands below use Bash. In PowerShell, activate the virtual environment with `.\.venv\Scripts\Activate.ps1` and use `Copy-Item` in place of `cp`.

**Backend** · From the repository root

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt -r requirements-dev.txt
cp .env.example .env
alembic upgrade head
python -m app.seed
uvicorn app.main:app --reload --port 8000 --no-proxy-headers
```

**Frontend** · In a second terminal from the repository root

```bash
cd frontend
npm ci
cp .env.example .env.local
npm run dev
```

Open [the local homepage](http://localhost:3000/) or [local API docs](http://127.0.0.1:8000/docs). Run Alembic before starting with a fresh or older versioned database. For an unversioned legacy SQLite file, create a verified backup and compare its tables, columns, indexes, and constraints with the migrations before stamping a matching revision.

### Environment variables

| File | Variables and purpose |
| --- | --- |
| `backend/.env` | `DATABASE_URL` defaults to `sqlite:///./duolingo.db`. `ENVIRONMENT` controls production safeguards. `CORS_ORIGINS` lists allowed browser origins. `AUTO_SEED` controls startup seeding, and `HEART_REGEN_MINUTES` defaults to 30. |
| `backend/.env` | `DEEPGRAM_API_KEY` enables transcription and stays server-side. Optional `DEEPGRAM_MODEL` defaults to `nova-2`. `SPEECH_LEARNER_DAILY_LIMIT` and `SPEECH_DAILY_TRANSCRIPTION_LIMIT` set the UTC-day budgets. |
| `frontend/.env.local` | `NEXT_PUBLIC_API_BASE_URL` is the browser-visible API base URL. The local template uses `http://127.0.0.1:8000`. Set the public HTTPS API origin for hosted builds. |

### Verification commands

Run backend commands from `backend/` with the virtual environment active, and frontend commands from `frontend/`.

| Area | Commands |
| --- | --- |
| Backend quality | `python -m pip check`, `ruff check app tests`, `ruff format --check app tests`, `mypy app` |
| Backend tests | `python -m pytest` for the full suite, or `python -m pytest tests/test_migrations.py` for fresh and upgrade migrations |
| Frontend | `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run build` |

## CI and production deployment

GitHub Actions runs path-aware CI on PRs to `main` or `develop`, merge-queue checks, pushes to `main`, and manual dispatch. The aggregate **CI required** check is intended for branch protection and handles deliberately skipped jobs.

| Changes | CI selected | Automatic release on `main` |
| --- | --- | --- |
| Frontend code or configuration | Frontend | Vercel |
| Backend runtime, migrations, Docker, or release configuration | Backend | AWS after backend CI passes |
| Backend tests and development tooling | Backend | Only CI |
| Shared CI code | Both | Only CI |
| Other shared root inputs | Both | Vercel |
| Documentation only | Lightweight change detection and aggregate check | Skipped |

Mixed changes combine the relevant checks. Manual CI runs both suites. Manual backend deployment from `main` runs the reusable backend CI. Automatic backend deployment reuses CI for the exact push commit.

- **Vercel** builds the production branch `main` from `frontend/`. The ignored-build script uses Vercel’s previous successful commit and the shared path classifier. It permits builds when it cannot establish the comparison.
- **AWS** deploys to the existing EC2 Compose project in `ap-southeast-2`. GitHub OIDC assumes the deployment role. The workflow detects the EC2 architecture, supports ARM64 builds, pushes an immutable commit-SHA tag to `duolingo-backend` in ECR, and deploys the digest through SSM Run Command.
- **Persistent data and secrets.** The host project lives at `/opt/duolingo` and mounts `/opt/duolingo/data` at `/data`. The workflow uses the existing Compose environment and host-side secret provisioning, including any existing Parameter Store setup. Cloudflare Tunnel continues routing HTTPS while deployment replaces only the backend container.
- **Recovery.** GitHub and host locks serialize releases. The host verifies a SQLite snapshot before migrations, checks the candidate in isolation, then verifies local and public health after cutover. Pre-cutover rollback can restore the snapshot. After cutover, automatic image rollback requires the same Alembic revision. A changed revision calls for a compatible roll-forward that preserves new writes.

The deployment configuration describes a single-instance demo with a short maintenance window during backend replacement. GitHub Actions reads `AWS_REGION`, `AWS_ACCOUNT_ID`, `AWS_ROLE_ARN`, `ECR_REPOSITORY`, `EC2_INSTANCE_ID`, `DEPLOY_DIRECTORY`, `BACKEND_URL`, and `FRONTEND_URL` from repository variables. The setup commands, IAM scopes, and recovery procedures are available in the [deployment runbook from Git history](https://github.com/Ketan1317/Assignment-Duolingo-Clone/blob/02a2820234cf7b22576c44a6e34eca65ab8d38d3/docs/DEPLOYMENT.md).

## Design trade-offs and references

The shared learner makes the demo directly accessible and also means that visitors affect the same saved XP, hearts, and preferences. SQLite and a single API worker keep operation simple, with serialized writes and no multi-instance write scaling. The leaderboard combines saved activity with seeded rivals. Paid and social screens demonstrate navigation and states using simulated data. Duolingo branding belongs to its owner.

- [Engineering rules](AGENTS.md) for repository conventions.
