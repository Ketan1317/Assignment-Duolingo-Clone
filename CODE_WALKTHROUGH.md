# Code Walkthrough

## What the application is

This repository is a single-learner language-learning demo with a Next.js client, a FastAPI API, and SQLite persistence. The learning path, lessons, exercise checking, progress, XP, streaks, hearts, profile, and leaderboard are connected to the backend. The default learner is shared; this is a deliberate assignment simplification, not user authentication.

The main code areas are:

- `frontend/src/app/`: route-level pages and layouts.
- `frontend/src/features/`: frontend API contracts, API functions, and React Query hooks grouped by feature.
- `frontend/src/components/`: reusable UI and exercise components.
- `frontend/src/lib/`: shared HTTP transport, error types, and browser utilities.
- `backend/app/routers/`: HTTP endpoints.
- `backend/app/schemas/`: Pydantic request and response contracts.
- `backend/app/services/`: business rules and multi-step use cases.
- `backend/app/repositories/`: SQLAlchemy queries and persistence.
- `backend/app/models/`: relational database tables and constraints.
- `backend/alembic/versions/`: ordered database schema changes.

## Frontend-to-backend request path

1. A route or component calls a feature hook, such as a lesson mutation or the learner query.
2. The hook calls a feature API function. Its Zod schema validates request input and the response.
3. `frontend/src/lib/api-client.ts` performs HTTP and normalizes network, HTTP, and contract errors as `ApiError`. Production requires an explicit HTTPS API URL; development can use localhost.
4. FastAPI validates the request against a Pydantic schema and the router resolves request-scoped dependencies.
5. The service applies domain rules and calls repositories for database reads and writes.
6. FastAPI serializes an explicit response schema. The frontend validates it again before the hook exposes it to UI code.

This keeps presentation components away from raw endpoint construction and keeps SQL out of routers and services.

## Lesson lifecycle

### Starting and resuming

`backend/app/routers/lesson.py` receives start, resume, answer, completion, speech, and skip requests. It delegates to `LessonService`; request-scoped providers in `backend/app/core/dependencies.py` assemble repositories, the learner, clock, and speech provider.

`LessonService.start_lesson` checks that the requested lesson exists and is available, then creates a persisted attempt. Exercise serialization omits answer keys. The frontend lesson API and hooks initialize the player, and `frontend/src/features/lesson/lessonReducer.ts` owns its phase transitions, answer selection, feedback, mistake queue, timer, and completion state.

An in-progress attempt can be restored through the resume endpoint after a page refresh. The service returns server-side attempt state; the client does not decide which answers were correct or whether a lesson is complete.

### Checking answers

The UI renders the exercise according to its discriminated exercise type. Submissions go through the shared API client to the answer endpoint. The service verifies the attempt belongs to the current learner, validates the answer against the stored exercise, records it with an idempotency key, updates hearts on an incorrect answer, and fails the attempt when the learner runs out of hearts. The response includes correctness and the appropriate feedback, but the client never supplies a `correct` flag.

Exercise-specific checking is selected through the registry in `backend/app/services/exercise_checkers/`. Normalization and validation stay server-side.

### Completing

Completion is a service use case rather than a UI-side reward calculation. It marks the attempt complete once, updates lesson progress, records XP, recalculates streak and daily progress, and evaluates achievement rules. Repository constraints and idempotency checks protect against duplicate rewards. The response is rendered by `LessonCompletionScreen`, split from the larger player component.

Practice and timed modes share the attempt lifecycle while applying their own eligibility, timer, and reward rules. A standard lesson, practice round, listening round, and Legendary challenge are not interchangeable from the server's perspective.

## Speech integration and its limits

The browser records microphone audio, but it does not call Deepgram directly. The backend checks the exercise and attempt, content type, media signature, parsable duration, and byte limits before transcription. The multipart middleware caps request size; the route also reads at most the allowed audio bytes plus one byte to detect overflow.

`SpeechService` reserves both a per-attempt limit and a persisted shared daily budget before calling the provider. The daily cap is configurable. Provider credentials remain in backend environment variables. Provider failures are logged and surfaced as application errors; reserved budget is not restored after a provider call fails, preventing retries from bypassing the quota.

These controls reduce abuse of a shared paid integration, but they do not replace authentication or per-user billing controls. In a public deployment, the shared learner and shared daily quota remain important limitations.

## Persistence and migrations

SQLAlchemy models describe the curriculum, users, lesson progress, attempts, exercise answers, daily XP, achievements, leaderboard data, preferences, and speech usage. Database checks and unique constraints enforce invariants such as heart bounds, valid daily goals, one default learner, and uniqueness of per-user progress.

Alembic is the schema history. The current revision is `81f63d90b27c`; upgrade versioned databases with `alembic upgrade head`. The seed script creates the sample course and learner idempotently. SQLite is configured for foreign keys and WAL behavior. Hosted deployment requires a persistent volume and one application replica.

## Learner preferences

`SettingsPreferences` owns the preferences panel UI. It submits settings through the existing mutation hook; the backend schema and service persist lesson sound, animation, motivational-message, listening-exercise, timezone, and daily-goal values. The user response includes these settings so relevant lesson flows can apply them. Theme selection remains client-local in the UI store.

## Testing and verification

The backend tests use pytest and FastAPI's test client. The frontend tests use Vitest for API errors, utility behavior, avatar options, and lesson reducer transitions. Latest local results: **39 backend tests and 18 frontend tests passed**. Ruff lint/format, mypy, TypeScript, ESLint, the production build, and targeted Prettier checks also passed.

The repository-wide Prettier check is now clean. The backend test run emits a Starlette/AnyIO deprecation warning. Docker and hosted deployment checks have not been completed.

## Design choices and trade-offs

- **Service and repository layers:** provide clear ownership for domain decisions and SQL while staying small enough for this assignment.
- **Reducer for the lesson player:** exercise progression has explicit phases and failure/retry states; a reducer makes transitions reviewable and unit-testable.
- **SQLite:** makes local setup and deterministic testing easy. Concurrent-write throughput and multi-replica deployment are not production strengths.
- **Single learner:** avoids authentication scope creep, but any visitor to a public demo can modify the same progress.
- **Deepgram:** provides a real speech flow, but adds a secret-bearing paid integration and abuse risk beyond the core assignment. Server-side validation and quotas mitigate, but do not eliminate, that risk.
- **Emulated browser viewports:** useful for responsive checks, but they do not verify physical devices, all browser engines, or assistive technology.

## Interview practice questions

1. Trace one answer from the React component through Zod, FastAPI, service, repository, and back to the feedback bar.
2. Why are answer keys omitted from the start-attempt response, and where is correctness decided?
3. How does the idempotency key prevent a retry from deducting hearts or awarding XP twice?
4. Which layer owns the transaction for a multi-step lesson completion, and why?
5. How does the lesson reducer represent retrying mistakes without losing the overall lesson state?
6. What happens when the user refreshes during a lesson?
7. How do the clock abstraction and daily activity records make streak behavior testable?
8. What does the daily speech budget protect against, and why is it reserved before the external call?
9. Why is CORS not an authentication mechanism?
10. What would need to change before using the shared learner model in a multi-user production service?
11. Why does SQLite deployment require a persistent volume and a single replica here?
12. Which checks are unit tests, and which deployment or browser risks remain untested?
