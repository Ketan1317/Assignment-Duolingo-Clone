"""Lesson player orchestration: attempts, answer evaluation, hearts, XP, and unlock transitions."""

import json
import random
import uuid
from datetime import timedelta
from math import ceil

from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.constants import (
    LEGENDARY_XP,
    PERFECT_LESSON_BONUS_XP,
    PRACTICE_LESSON_XP,
    SPEECH_ALLOWED_CONTENT_TYPES,
    SPEECH_MAX_AUDIO_BYTES,
    SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT,
    SPEECH_MIN_AUDIO_BYTES,
    TIMED_PRACTICE_BONUS_XP,
    TIMED_PRACTICE_SECONDS,
)
from app.core.errors import (
    AttemptNotActiveError,
    LessonAlreadyCompletedError,
    LessonLockedError,
    NotFoundError,
    OutOfHeartsError,
    SpeechNotConfiguredError,
    SpeechPayloadTooLargeError,
    SpeechRateLimitError,
    SpeechValidationError,
    ValidationDomainError,
)
from app.models.course import Exercise
from app.models.session import ExerciseAttempt, LessonSession
from app.models.user import User, UserLessonProgress
from app.repositories.attempt_repo import AttemptRepository
from app.repositories.course_repo import CourseRepository
from app.repositories.gamification_repo import GamificationRepository
from app.repositories.user_repo import UserRepository
from app.schemas.lesson import (
    AnswerRequest,
    AnswerResponse,
    CompleteLessonResponse,
    ExerciseOptionOut,
    ExerciseOut,
    LessonStartResponse,
    SessionResumeResponse,
    SkipSpeakingResponse,
    SpeechTranscribeResponse,
    attempt_exercises,
)
from app.services.achievement_service import AchievementService
from app.services.exercise_checkers import evaluate_answer
from app.services.gamification_service import GamificationService
from app.services.hearts_service import HeartsService
from app.services.speech_service import SpeechTranscriber, resolve_course_speech_params

LISTENING_TITLE = "Spanish listening challenge"


def xp_for_attempt(
    lesson_xp_reward: int,
    is_practice_mode: bool,
    timed: bool,
    incorrect_count: int,
) -> tuple[int, int]:
    """Pure XP reward calculation: base XP + timed blitz + perfect bonus."""
    base_xp = PRACTICE_LESSON_XP if is_practice_mode else lesson_xp_reward
    if is_practice_mode and timed:
        base_xp += TIMED_PRACTICE_BONUS_XP
    perfect_bonus = PERFECT_LESSON_BONUS_XP if incorrect_count == 0 else 0
    return base_xp, perfect_bonus


def _serialize_exercise(exercise: Exercise, hide_hints: bool = False) -> ExerciseOut:
    opts = sorted(exercise.options, key=lambda o: o.order_index)
    if exercise.exercise_type == "match_pairs":
        lefts = [o for o in opts if o.side == "left"]
        rights = [o for o in opts if o.side == "right"]
        rng = random.Random(exercise.id * 97)
        rng.shuffle(rights)
        opts = lefts + rights

    return ExerciseOut(
        id=exercise.id,
        order_index=exercise.order_index,
        exercise_type=exercise.exercise_type,
        prompt_instruction=exercise.prompt_instruction,
        prompt_text=exercise.prompt_text,
        prompt_audio_text=None if hide_hints else exercise.prompt_audio_text,
        hint_text=None if hide_hints else exercise.hint_text,
        options=[
            ExerciseOptionOut(
                id=o.id,
                order_index=position,
                text=o.text,
                side=o.side,
                icon_hint=o.icon_hint,
            )
            for position, o in enumerate(opts, start=1)
        ],
    )


class LessonService:
    """Enforces lesson progression, heart penalties, and atomic idempotent completions."""

    def __init__(
        self,
        db: Session,
        course_repo: CourseRepository,
        user_repo: UserRepository,
        attempt_repo: AttemptRepository,
        gamification_repo: GamificationRepository,
        hearts_service: HeartsService,
        gamification_service: GamificationService,
        achievement_service: AchievementService,
        clock: Clock,
        speech_transcriber: SpeechTranscriber | None = None,
        deepgram_model: str = "nova-2",
    ) -> None:
        self._db = db
        self._course_repo = course_repo
        self._user_repo = user_repo
        self._attempt_repo = attempt_repo
        self._gamification_repo = gamification_repo
        self._hearts = hearts_service
        self._gamification = gamification_service
        self._achievements = achievement_service
        self._clock = clock
        self._speech_transcriber = speech_transcriber
        self._deepgram_model = deepgram_model

    def start_lesson(self, user: User, lesson_id: int, legendary: bool = False) -> LessonStartResponse:
        self._hearts.regenerate_if_due(user)

        lesson = self._course_repo.get_lesson_with_exercises(lesson_id)
        if not lesson:
            raise NotFoundError("Lesson not found.")

        progress = self._user_repo.get_lesson_progress(user.id, lesson_id)
        status = progress.status if progress else ("available" if lesson.global_order == 1 else "locked")
        if status == "locked":
            raise LessonLockedError()

        if user.hearts <= 0:
            raise OutOfHeartsError()

        exercises = sorted(lesson.exercises, key=lambda e: e.order_index)
        if legendary:
            skill_ids = self._course_repo.list_skill_lesson_ids(lesson.skill_id)
            completed = {
                row.lesson_id
                for row in self._user_repo.list_progress_for_user(user.id)
                if row.status == "completed"
            }
            if lesson.id != skill_ids[0] or not set(skill_ids).issubset(completed):
                raise LessonLockedError("Complete the skill before attempting its Legendary challenge.")
            if progress and progress.crown_level >= 2:
                raise LessonAlreadyCompletedError("Legendary challenge already completed.")
            exercises = [
                exercise
                for exercise in self._course_repo.list_exercises_for_lessons(skill_ids)
                if exercise.exercise_type in {"type_answer", "match_pairs", "word_bank"}
            ]
            if not exercises:
                raise NotFoundError("No Legendary exercises are available.")
            random.Random().shuffle(exercises)
            exercises = exercises[:8]
        session_id = str(uuid.uuid4())
        session = LessonSession(
            id=session_id,
            user_id=user.id,
            lesson_id=lesson.id,
            is_legendary=legendary,
            status="in_progress",
            is_practice_mode=False,
            exercise_ids_json=json.dumps([ex.id for ex in exercises]),
        )
        self._attempt_repo.add_session(session)
        self._db.commit()

        return LessonStartResponse(
            session_id=session_id,
            lesson_id=lesson.id,
            lesson_title=f"Legendary: {lesson.title}" if legendary else lesson.title,
            lesson_type="legendary" if legendary else lesson.lesson_type,
            is_practice_mode=False,
            hearts=user.hearts,
            max_hearts=user.max_hearts,
            exercises=[_serialize_exercise(ex, hide_hints=legendary) for ex in exercises],
        )

    def start_practice_session(
        self, user: User, timed: bool = False, *, listening: bool = False
    ) -> LessonStartResponse:
        self._hearts.regenerate_if_due(user)

        first_lesson = self._course_repo.get_first_lesson()
        if not first_lesson:
            raise NotFoundError("No lessons seeded.")

        if listening:
            pool = self._course_repo.list_listening_exercises()
        else:
            target_ids = self._user_repo.list_unlocked_lesson_ids(user.id) or [first_lesson.id]
            pool = self._course_repo.list_exercises_for_lessons(target_ids)
        if not pool:
            raise NotFoundError("No exercises available for practice.")

        if timed:
            difficulty = {
                "multiple_choice": 0,
                "fill_in_blank": 1,
                "word_bank": 2,
                "match_pairs": 3,
                "type_answer": 4,
            }
            pool = [exercise for exercise in pool if exercise.exercise_type in difficulty]
            if not pool:
                raise NotFoundError("No eligible exercises available for timed practice.")
        selected = random.Random().sample(pool, k=min(5, len(pool)))
        if timed:
            selected.sort(key=lambda exercise: difficulty[exercise.exercise_type])
        session_id = str(uuid.uuid4())
        session = LessonSession(
            id=session_id,
            user_id=user.id,
            lesson_id=first_lesson.id,
            status="in_progress",
            is_practice_mode=True,
            is_listening_practice=listening,
            deadline_at=self._clock.now_utc() + timedelta(seconds=TIMED_PRACTICE_SECONDS) if timed else None,
            exercise_ids_json=json.dumps([ex.id for ex in selected]),
        )
        self._attempt_repo.add_session(session)
        self._db.commit()

        return LessonStartResponse(
            session_id=session_id,
            lesson_id=first_lesson.id,
            lesson_title=LISTENING_TITLE
            if listening
            else "Timed XP Blitz (60s)"
            if timed
            else "Hearts Practice Review",
            lesson_type="standard",
            is_practice_mode=True,
            time_limit_seconds=TIMED_PRACTICE_SECONDS if timed else None,
            hearts=user.hearts,
            max_hearts=user.max_hearts,
            exercises=[_serialize_exercise(ex) for ex in selected],
        )

    def abandon_attempt(self, user: User, session_id: str) -> None:
        session = self._attempt_repo.get_session_for_user(session_id, user.id)
        if not session:
            raise NotFoundError("Lesson attempt not found.")
        self._attempt_repo.abandon_if_active(session.id)
        self._db.commit()

    def _remaining_seconds(self, session: LessonSession) -> int | None:
        if session.deadline_at is None or session.status == "completed":
            return None
        seconds = ceil((session.deadline_at - self._clock.now_utc()).total_seconds())
        if seconds <= 0 or session.status == "failed":
            if session.status == "in_progress":
                self._attempt_repo.fail_if_active(session.id)
                self._db.commit()
            raise AttemptNotActiveError("Timed practice has expired.")
        return seconds

    def resume_attempt(self, user: User, session_id: str) -> SessionResumeResponse:
        self._hearts.regenerate_if_due(user)

        session = self._attempt_repo.get_session_for_user(session_id, user.id, with_attempts=True)
        if not session:
            raise NotFoundError("Lesson attempt not found.")

        lesson = self._course_repo.get_lesson_by_id(session.lesson_id)
        remaining = self._remaining_seconds(session)
        exercise_ids: list[int] = attempt_exercises.validate_json(session.exercise_ids_json, strict=True)
        exercises = self._course_repo.list_exercises_by_ids(exercise_ids)
        ex_map = {ex.id: ex for ex in exercises}
        ordered = [ex_map[eid] for eid in exercise_ids if eid in ex_map]
        completed_ids = sorted({att.exercise_id for att in session.attempts if att.is_correct})

        self._db.commit()
        return SessionResumeResponse(
            session_id=session.id,
            lesson_id=session.lesson_id,
            time_limit_seconds=remaining,
            lesson_title=LISTENING_TITLE
            if session.is_listening_practice
            else "Timed XP Blitz (60s)"
            if session.deadline_at is not None
            else "Hearts Practice Review"
            if session.is_practice_mode
            else (lesson.title if lesson else "Lesson"),
            lesson_type="legendary"
            if session.is_legendary
            else "standard"
            if session.is_practice_mode
            else (lesson.lesson_type if lesson else "standard"),
            status=session.status,
            is_practice_mode=session.is_practice_mode,
            hearts=user.hearts,
            max_hearts=user.max_hearts,
            completed_exercise_ids=completed_ids,
            correct_count=session.correct_count,
            incorrect_count=session.incorrect_count,
            exercises=[_serialize_exercise(ex, hide_hints=session.is_legendary) for ex in ordered],
        )

    def submit_answer(self, user: User, session_id: str, req: AnswerRequest) -> AnswerResponse:
        self._hearts.regenerate_if_due(user)

        session = self._attempt_repo.get_session_for_user(session_id, user.id, with_attempts=True)
        if not session:
            raise NotFoundError("Lesson attempt not found.")

        self._remaining_seconds(session)
        existing = self._attempt_repo.get_answer_by_idempotency(session.id, req.idempotency_key)
        if existing:
            return AnswerResponse(
                is_correct=existing.is_correct,
                correct_display=existing.correct_display,
                feedback_message=existing.feedback_message,
                hearts_remaining=user.hearts,
                session_status=session.status,
            )

        if session.status != "in_progress":
            raise AttemptNotActiveError(f"Attempt is already {session.status}.")

        session_ex_ids: list[int] = attempt_exercises.validate_json(session.exercise_ids_json, strict=True)
        if req.exercise_id not in session_ex_ids:
            raise ValidationDomainError("Exercise does not belong to this lesson attempt.")

        exercise = self._course_repo.get_exercise_with_options(req.exercise_id)
        if not exercise:
            raise NotFoundError("Exercise not found.")

        result = evaluate_answer(exercise, req.answer)

        prior_count = sum(1 for a in session.attempts if a.exercise_id == exercise.id)
        heart_deducted = False

        if result.is_correct:
            session.correct_count += 1
        else:
            session.incorrect_count += 1
            if session.is_legendary:
                session.status = "failed"
            elif not session.is_practice_mode:
                heart_deducted = self._hearts.deduct_heart(user)
                if user.hearts <= 0:
                    user.hearts = 0
                    session.status = "failed"

        attempt = ExerciseAttempt(
            session_id=session.id,
            exercise_id=exercise.id,
            attempt_number=prior_count + 1,
            submitted_answer_json=req.answer.model_dump_json(),
            is_correct=result.is_correct,
            heart_deducted=heart_deducted,
            feedback_message=result.feedback_message,
            correct_display=result.correct_display,
            idempotency_key=req.idempotency_key,
        )
        self._attempt_repo.add_answer_attempt(attempt)
        self._db.commit()

        return AnswerResponse(
            is_correct=result.is_correct,
            correct_display=result.correct_display,
            feedback_message=result.feedback_message,
            hearts_remaining=user.hearts,
            session_status=session.status,
        )

    def transcribe_speaking_audio(
        self,
        user: User,
        session_id: str,
        exercise_id: int,
        audio_bytes: bytes,
        content_type: str,
    ) -> SpeechTranscribeResponse:
        """Validate session, enforce size/rate limits, and transcribe audio via backend Deepgram."""
        if self._speech_transcriber is None:
            raise SpeechNotConfiguredError()

        session = self._attempt_repo.get_session_for_user(session_id, user.id, with_attempts=False)
        if not session:
            raise NotFoundError("Lesson attempt not found.")

        self._remaining_seconds(session)
        if session.status != "in_progress":
            raise AttemptNotActiveError(f"Attempt is already {session.status}.")

        session_ex_ids: list[int] = attempt_exercises.validate_json(session.exercise_ids_json, strict=True)
        if exercise_id not in session_ex_ids:
            raise ValidationDomainError("Exercise does not belong to this lesson attempt.")

        exercise = self._course_repo.get_exercise_with_options(exercise_id)
        if not exercise or exercise.exercise_type != "speaking":
            raise ValidationDomainError("Speech transcription is only valid for speaking exercises.")

        base_type = content_type.split(";")[0].strip().lower()
        if base_type not in SPEECH_ALLOWED_CONTENT_TYPES:
            raise SpeechValidationError(
                code="SPEECH_UNSUPPORTED_FORMAT",
                message="Unsupported audio format. Please record using your microphone.",
            )

        if len(audio_bytes) < SPEECH_MIN_AUDIO_BYTES:
            raise SpeechValidationError(
                code="SPEECH_EMPTY_AUDIO",
                message="No audio recorded. Speak clearly into your microphone and try again.",
            )

        if len(audio_bytes) > SPEECH_MAX_AUDIO_BYTES:
            raise SpeechPayloadTooLargeError()

        request_count = self._attempt_repo.reserve_speech_request(
            session.id, SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT
        )
        if request_count is None:
            raise SpeechRateLimitError()

        self._db.commit()

        flag_code, target_language = self._course_repo.get_course_language_for_exercise(exercise_id)
        model, language = resolve_course_speech_params(flag_code, target_language, self._deepgram_model)
        result = self._speech_transcriber.transcribe(audio_bytes, base_type, model, language)

        return SpeechTranscribeResponse(
            transcript=result.transcript,
            confidence=result.confidence,
            language=result.language,
            model=result.model,
            remaining_attempts=SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT - request_count,
        )

    def skip_speaking_exercise(
        self,
        user: User,
        session_id: str,
        exercise_id: int,
    ) -> SkipSpeakingResponse:
        """Allow learners without microphone access to drop a speaking card cleanly."""
        session = self._attempt_repo.get_session_for_user(session_id, user.id, with_attempts=False)
        if not session:
            raise NotFoundError("Lesson attempt not found.")

        self._remaining_seconds(session)
        if session.status != "in_progress":
            raise AttemptNotActiveError(f"Attempt is already {session.status}.")

        exercise = self._course_repo.get_exercise_with_options(exercise_id)
        if not exercise or exercise.exercise_type != "speaking":
            raise ValidationDomainError("Only speaking exercises can be skipped as Can't speak now.")

        session_ex_ids: list[int] = attempt_exercises.validate_json(session.exercise_ids_json, strict=True)
        if exercise_id not in session_ex_ids:
            return SkipSpeakingResponse(skipped=True, exercise_id=exercise_id, session_status=session.status)

        remaining_ids = [eid for eid in session_ex_ids if eid != exercise_id]
        if not remaining_ids:
            raise ValidationDomainError("Cannot skip the only remaining exercise in this session.")

        session.exercise_ids_json = json.dumps(remaining_ids)
        self._db.commit()
        return SkipSpeakingResponse(skipped=True, exercise_id=exercise_id, session_status=session.status)

    def complete_lesson(self, user: User, session_id: str) -> CompleteLessonResponse:
        session = self._attempt_repo.get_session_for_user(session_id, user.id, with_attempts=True)
        if not session:
            raise NotFoundError("Lesson attempt not found.")

        self._remaining_seconds(session)
        total_answers = session.correct_count + session.incorrect_count
        accuracy = round((session.correct_count / total_answers) * 100) if total_answers > 0 else 100
        today = self._clock.today_for_tz(user.timezone)

        if session.status == "completed":
            daily = self._gamification_repo.get_daily_activity(user.id, today)
            return CompleteLessonResponse(
                session_id=session.id,
                xp_earned=session.xp_awarded,
                perfect_bonus=PERFECT_LESSON_BONUS_XP if session.perfect_bonus_awarded else 0,
                total_xp=user.total_xp,
                weekly_xp=self._gamification.weekly_xp(user),
                daily_xp_earned=daily.xp_earned if daily else 0,
                daily_xp_goal=user.daily_xp_goal,
                daily_goal_met=bool(daily and daily.goal_met),
                accuracy_percent=accuracy,
                streak_incremented=False,
                new_streak=user.current_streak,
                hearts_restored=0,
                hearts=user.hearts,
                unlocked_lesson_id=None,
                newly_unlocked_achievements=[],
            )

        if session.is_legendary and session.status == "failed":
            raise AttemptNotActiveError("A Legendary challenge requires a perfect run.")
        if session.status == "failed" or (not session.is_practice_mode and user.hearts <= 0):
            raise OutOfHeartsError("Cannot complete attempt after running out of hearts.")

        if session.status != "in_progress":
            raise AttemptNotActiveError(f"Attempt is {session.status}.")

        expected_ids = set(attempt_exercises.validate_json(session.exercise_ids_json, strict=True))
        solved_ids = {answer.exercise_id for answer in session.attempts if answer.is_correct}
        if not expected_ids or not expected_ids.issubset(solved_ids):
            raise AttemptNotActiveError("Complete all exercises before finishing the lesson.")

        lesson = self._course_repo.get_lesson_by_id(session.lesson_id)
        if not lesson:
            raise NotFoundError("Lesson not found.")

        base_xp, perfect_bonus = xp_for_attempt(
            lesson_xp_reward=LEGENDARY_XP if session.is_legendary else lesson.xp_reward,
            is_practice_mode=session.is_practice_mode,
            timed=session.deadline_at is not None,
            incorrect_count=session.incorrect_count,
        )

        if session.is_legendary or session.is_listening_practice:
            perfect_bonus = 0

        # Conditional state transition stops duplicate completions under concurrent requests
        now = self._clock.now_utc()
        transitioned = self._attempt_repo.mark_completed_if_active(
            session_id=session.id,
            xp_awarded=base_xp + perfect_bonus,
            perfect_bonus_awarded=perfect_bonus > 0,
            completed_at=now,
        )
        if not transitioned:
            self._db.refresh(session)
            daily = self._gamification_repo.get_daily_activity(user.id, today)
            return CompleteLessonResponse(
                session_id=session.id,
                xp_earned=session.xp_awarded,
                perfect_bonus=PERFECT_LESSON_BONUS_XP if session.perfect_bonus_awarded else 0,
                total_xp=user.total_xp,
                weekly_xp=self._gamification.weekly_xp(user),
                daily_xp_earned=daily.xp_earned if daily else 0,
                daily_xp_goal=user.daily_xp_goal,
                daily_goal_met=bool(daily and daily.goal_met),
                accuracy_percent=accuracy,
                streak_incremented=False,
                new_streak=user.current_streak,
                hearts_restored=0,
                hearts=user.hearts,
                unlocked_lesson_id=None,
                newly_unlocked_achievements=[],
            )

        hearts_restored = 0
        unlocked_lesson_id: int | None = None

        if session.is_legendary:
            if not self._user_repo.claim_legendary_completion(user.id, lesson.id):
                self._db.rollback()
                raise LessonAlreadyCompletedError("Legendary challenge already completed.")
        elif session.is_practice_mode:
            if not session.is_listening_practice and user.hearts < user.max_hearts:
                user.hearts += 1
                hearts_restored = 1
                if user.hearts >= user.max_hearts:
                    user.last_heart_lost_at = None
        else:
            prog = self._user_repo.get_lesson_progress(user.id, lesson.id)
            if not prog:
                prog = UserLessonProgress(
                    user_id=user.id,
                    lesson_id=lesson.id,
                    status="completed",
                    attempts_count=1,
                    best_accuracy=accuracy,
                    crown_level=1,
                    completed_at=now,
                )
                self._user_repo.add_lesson_progress(prog)
            else:
                prog.status = "completed"
                prog.attempts_count += 1
                prog.best_accuracy = max(prog.best_accuracy, accuracy)
                prog.crown_level = max(prog.crown_level, 1)
                prog.completed_at = now

            next_lesson = self._course_repo.get_next_lesson(lesson.global_order)
            if next_lesson:
                next_prog = self._user_repo.get_lesson_progress(user.id, next_lesson.id)
                if not next_prog:
                    self._user_repo.add_lesson_progress(
                        UserLessonProgress(user_id=user.id, lesson_id=next_lesson.id, status="available")
                    )
                    unlocked_lesson_id = next_lesson.id
                elif next_prog.status == "locked":
                    next_prog.status = "available"
                    unlocked_lesson_id = next_lesson.id

        streak_incremented, daily_xp_earned, daily_goal_met = self._gamification.record_completion_rewards(
            user=user,
            session_id=session.id,
            base_xp=base_xp,
            perfect_bonus=perfect_bonus,
            accuracy_percent=accuracy,
        )

        newly_unlocked = self._achievements.evaluate_and_unlock(
            user=user,
            is_perfect_lesson=(session.incorrect_count == 0 and not session.is_practice_mode),
        )

        self._db.commit()
        self._user_repo.refresh(user)

        return CompleteLessonResponse(
            session_id=session.id,
            xp_earned=base_xp + perfect_bonus,
            perfect_bonus=perfect_bonus,
            total_xp=user.total_xp,
            weekly_xp=self._gamification.weekly_xp(user),
            daily_xp_earned=daily_xp_earned,
            daily_xp_goal=user.daily_xp_goal,
            daily_goal_met=daily_goal_met,
            accuracy_percent=accuracy,
            streak_incremented=streak_incremented,
            new_streak=user.current_streak,
            hearts_restored=hearts_restored,
            hearts=user.hearts,
            unlocked_lesson_id=unlocked_lesson_id,
            newly_unlocked_achievements=newly_unlocked,
        )
