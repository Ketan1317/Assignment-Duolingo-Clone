# Lesson Player Engine Deep Analysis

**Classification Legend:** `[VERIFIED]` Live browser inspection • `[DOCUMENTED]` Official docs • `[PROPOSED]` Implementation design  

---

## 1. End-to-End Lesson Lifecycle (14 Steps)

See [lesson-flow.mmd](file:///c:/Users/MANI%20COMPUTER%20LNG/Desktop/Duolingo/research/diagrams/lesson-flow.mmd).

1. **Select Lesson:** Learner clicks an `available` (or `completed` replay) node on `/learn` and clicks **"START +15 XP"** in the `NodePopover`.
2. **Pre-Flight Heart Check:** Frontend checks cached `hearts > 0` (if `0`, opens `OutOfHeartsModal` immediately). Server also enforces `hearts > 0` (`409 Conflict` if `0`).
3. **Initialize Session:** `POST /api/lessons/{lessonId}/start` creates a UUID `lesson_session` row (`status = 'in_progress'`) and returns stripped `exercises[]` (no `is_correct` or `accepted_answers` leaked to client!). `sessionId` is stored in URL query/state + `sessionStorage` for refresh survival.
4. **Load Exercise:** `ExerciseHost` renders exercise `queue[0]` from local queue state. Progress bar displays `completedUniqueCount / totalExercises`.
5. **Input Answer:** Learner interacts with the exercise (`MC` click or `1-4`, `WB` chip tap, `MP` pair taps, `FITB` option tap, or `TA` keyboard input). `"CHECK"` button transitions from disabled (`#E5E5E5` bg / `#AFAFAF` text) to active Feather Green (`#58CC02` bg / `#58A700` bottom lip).
6. **Submit & Validate:** Clicking `"CHECK"` (or pressing `Enter`) generates a per-attempt `idempotency_key` (`crypto.randomUUID()`) and posts to `POST /api/sessions/{sessionId}/answer`.
7. **Immediate Feedback Bar:**
   - **Correct:** Bottom footer morphs/slides to Soft Green (`#D7FFB8`) with `#58A700` badge, `"Nicely done!"` / `"Great job!"`, and green `"CONTINUE"` button. Progress bar increments smoothly.
   - **Incorrect:** Bottom footer slides to Soft Red (`#FFDFE0`) with `#EA2B2B` badge, `"Correct solution:"` + expected answer, and red `"GOT IT"` button.
8. **Heart Deduction:** On incorrect answer in standard mode, server atomically decrements `users.hearts -= 1`. UI triggers heart-shake animation.
9. **Out-of-Hearts Interruption:** If `hearts_remaining === 0`, `session_status` becomes `'failed'` and clicking `"GOT IT"` opens the `OutOfHeartsModal` (offering Practice Refill or Exit).
10. **Queue Retry (Spaced Mistake Review):** If incorrect and `hearts_remaining > 0`, the frontend pushes the missed exercise to the **end of the local lesson queue** (mirroring Duolingo's behavior where you must eventually answer missed questions correctly before finishing the lesson).
11. **Complete Lesson:** Once the queue is empty (all exercises answered correctly), frontend calls `POST /api/sessions/{sessionId}/complete`.
12. **Reward & Persistence:** Backend atomically awards XP (`+15` base + `+5` perfect bonus if `incorrect_count == 0`), updates `daily_activity`, evaluates `current_streak`, marks `user_lesson_progress = 'completed'`, unlocks the next lesson, and checks `achievements`.
13. **Celebration Screen:** `LessonCompleteModal` displays animated XP counter, accuracy badge, streak flame animation, and Daily Goal progress bar.
14. **Return to Path:** Clicking `"CONTINUE"` invalidates `['me', 'path', 'leaderboard', 'profile']` queries and navigates back to `/learn`, auto-scrolling to the newly unlocked node.

---

## 2. Refresh, Abandonment & Edge-Case Recovery

- **Mid-Lesson Page Refresh:** `LessonPlayer` reads `sessionId` from `?session=<uuid>` (or `sessionStorage`), calls `GET /api/sessions/{sessionId}`, reconstructs remaining `exercises` by filtering out `completed_exercise_ids`, restores `hearts_remaining`, and resumes seamlessly without losing progress or resetting hearts.
- **Quit Confirmation:** Clicking the top-left `X` button opens a bottom-sheet/modal: *"Wait, don't go! You'll lose your progress if you quit now."* with **"KEEP LEARNING"** (blue/green) and **"END SESSION"** (text danger button).
- **Audio Placeholder (`REQ-MOCK-01` / `REQ-OPT-01`):** Optional speaker button uses browser `window.speechSynthesis` (`lang = 'es-ES'`) when available, gracefully degrading to a muted/visual-only badge if unsupported.

---

## 3. Reusable Exercise Engine Contract

Rather than 5 separate lesson page implementations, `LessonPlayer` delegates rendering to one polymorphic `<ExerciseRenderer />`:

```tsx
interface ExerciseRendererProps {
  exercise: Exercise;
  disabled: boolean; // true while feedback banner is open
  value: AnswerPayload | null;
  onChange: (payload: AnswerPayload | null) => void;
  onSubmitShortcut: () => void; // Enter key support
}
```

Each of the 5 exercise components is a pure controlled view component implementing `ExerciseRendererProps`.
