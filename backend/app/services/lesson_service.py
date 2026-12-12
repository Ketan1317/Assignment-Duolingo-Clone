import json
import random
import uuid

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.course import Exercise, Lesson
from app.models.session import ExerciseAttempt, LessonSession
from app.models.user import User, UserLessonProgress
from app.schemas.lesson import (
    AnswerRequest,
    AnswerResponse,
    CompleteLessonResponse,
    ExerciseOptionOut,
    ExerciseOut,
    LessonStartResponse,
    SessionResumeResponse,
)
from app.services.achievement_service import evaluate_achievements
from app.services.gamification_service import (
    build_user_summary,
    record_xp_and_streak,
    regenerate_hearts_if_due,
    utc_now,
)
from app.services.validator_service import evaluate_answer


def _serialize_exercise(exercise: Exercise) -> ExerciseOut:
    opts = list(sorted(exercise.options, key=lambda o: o.order_index))
    if exercise.exercise_type == "match_pairs":
        lefts = [o for o in opts if o.side == "left"]
        rights = [o for o in opts if o.side == "right"]
        rng = random.Random(exercise.id * 97)
        rng.shuffle(rights)
        opts = lefts + rights

    return ExerciseOut(
        id=exercise.id,
        order_index=exercise.order_index,
        exercise_type=exercise.exercise_type,  # type: ignore[arg-type]
        prompt_instruction=exercise.prompt_instruction,
        prompt_text=exercise.prompt_text,
        prompt_audio_text=exercise.prompt_audio_text,
        hint_text=exercise.hint_text,
        options=[
            ExerciseOptionOut(
                id=o.id,
                order_index=o.order_index,
                text=o.text,
                side=o.side,  # type: ignore[arg-type]
                icon_hint=o.icon_hint,
            )
            for o in opts
        ],
    )


def start_lesson(db: Session, user: User, lesson_id: int) -> LessonStartResponse:
    regenerate_hearts_if_due(db, user)

    lesson = db.scalar(
        select(Lesson)
        .where(Lesson.id == lesson_id)
        .options(selectinload(Lesson.exercises).selectinload(Exercise.options))
    )
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    progress = db.scalar(
        select(UserLessonProgress).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.lesson_id == lesson_id,
        )
    )
    status = progress.status if progress else ("available" if lesson.global_order == 1 else "locked")
    if status == "locked":
        raise HTTPException(status_code=403, detail="Lesson is locked. Complete previous lessons first.")

    if user.hearts <= 0:
        raise HTTPException(status_code=409, detail="OUT_OF_HEARTS")

    exercises = sorted(lesson.exercises, key=lambda e: e.order_index)
    session_id = str(uuid.uuid4())
    session = LessonSession(
        id=session_id,
        user_id=user.id,
        lesson_id=lesson.id,
        status="in_progress",
        is_practice_mode=False,
        exercise_ids_json=json.dumps([ex.id for ex in exercises]),
    )
    db.add(session)
    db.commit()

    return LessonStartResponse(
        session_id=session_id,
        lesson_id=lesson.id,
        lesson_title=lesson.title,
        is_practice_mode=False,
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        exercises=[_serialize_exercise(ex) for ex in exercises],
    )


def start_practice_session(db: Session, user: User, timed: bool = False) -> LessonStartResponse:
    """Start a heart-refill or 60s timed blitz practice session from unlocked lessons."""
    regenerate_hearts_if_due(db, user)

    unlocked_lesson_ids = db.scalars(
        select(UserLessonProgress.lesson_id).where(
            UserLessonProgress.user_id == user.id,
            UserLessonProgress.status.in_(["completed", "available"]),
        )
    ).all()

    first_lesson = db.scalar(select(Lesson).order_by(Lesson.global_order).limit(1))
    if not first_lesson:
        raise HTTPException(status_code=404, detail="No lessons seeded")

    target_ids = unlocked_lesson_ids or [first_lesson.id]
    pool = db.scalars(
        select(Exercise)
        .where(Exercise.lesson_id.in_(target_ids))
        .options(selectinload(Exercise.options))
    ).all()
    if not pool:
        raise HTTPException(status_code=404, detail="No exercises available for practice")

    rng = random.Random()
    selected = rng.sample(pool, k=min(5, len(pool)))

    session_id = str(uuid.uuid4())
    session = LessonSession(
        id=session_id,
        user_id=user.id,
        lesson_id=first_lesson.id,
        status="in_progress",
        is_practice_mode=True,
        exercise_ids_json=json.dumps([ex.id for ex in selected]),
    )
    db.add(session)
    db.commit()

    return LessonStartResponse(
        session_id=session_id,
        lesson_id=first_lesson.id,
        lesson_title="Timed XP Blitz (60s)" if timed else "Hearts Practice Review",
        is_practice_mode=True,
        time_limit_seconds=60 if timed else None,
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        exercises=[_serialize_exercise(ex) for ex in selected],
    )


def resume_session(db: Session, user: User, session_id: str) -> SessionResumeResponse:
    regenerate_hearts_if_due(db, user)

    session = db.scalar(
        select(LessonSession)
        .where(LessonSession.id == session_id, LessonSession.user_id == user.id)
        .options(selectinload(LessonSession.attempts))
    )
    if not session:
        raise HTTPException(status_code=404, detail="Lesson session not found")

    lesson = db.scalar(select(Lesson).where(Lesson.id == session.lesson_id))
    exercise_ids: list[int] = json.loads(session.exercise_ids_json)
    exercises = db.scalars(
        select(Exercise)
        .where(Exercise.id.in_(exercise_ids))
        .options(selectinload(Exercise.options))
    ).all()
    ex_map = {ex.id: ex for ex in exercises}
    ordered_exercises = [ex_map[eid] for eid in exercise_ids if eid in ex_map]

    completed_ids = sorted({att.exercise_id for att in session.attempts if att.is_correct})

    return SessionResumeResponse(
        session_id=session.id,
        lesson_id=session.lesson_id,
        lesson_title="Hearts Practice Review" if session.is_practice_mode else (lesson.title if lesson else "Lesson"),
        status=session.status,  # type: ignore[arg-type]
        is_practice_mode=session.is_practice_mode,
        hearts=user.hearts,
        max_hearts=user.max_hearts,
        completed_exercise_ids=completed_ids,
        correct_count=session.correct_count,
        incorrect_count=session.incorrect_count,
        exercises=[_serialize_exercise(ex) for ex in ordered_exercises],
    )


def submit_answer(db: Session, user: User, session_id: str, req: AnswerRequest) -> AnswerResponse:
    regenerate_hearts_if_due(db, user)

    session = db.scalar(
        select(LessonSession)
        .where(LessonSession.id == session_id, LessonSession.user_id == user.id)
        .options(selectinload(LessonSession.attempts))
    )
    if not session:
        raise HTTPException(status_code=404, detail="Lesson session not found")

    existing_attempt = db.scalar(
        select(ExerciseAttempt).where(
            ExerciseAttempt.session_id == session.id,
            ExerciseAttempt.idempotency_key == req.idempotency_key,
        )
    )
    if existing_attempt:
        return AnswerResponse(
            is_correct=existing_attempt.is_correct,
            correct_display=existing_attempt.correct_display,
            feedback_message=existing_attempt.feedback_message,
            hearts_remaining=user.hearts,
            session_status=session.status,  # type: ignore[arg-type]
        )

    if session.status != "in_progress":
        raise HTTPException(status_code=409, detail=f"Session is already {session.status}")

    session_exercise_ids: list[int] = json.loads(session.exercise_ids_json)
    if req.exercise_id not in session_exercise_ids:
        raise HTTPException(status_code=400, detail="Exercise does not belong to this session")

    exercise = db.scalar(
        select(Exercise)
        .where(Exercise.id == req.exercise_id)
        .options(selectinload(Exercise.options))
    )
    if not exercise:
        raise HTTPException(status_code=404, detail="Exercise not found")

    result = evaluate_answer(exercise, req.answer)

    prior_attempts_for_ex = sum(1 for a in session.attempts if a.exercise_id == exercise.id)
    heart_deducted = False

    if result.is_correct:
        session.correct_count += 1
    else:
        session.incorrect_count += 1
        if not session.is_practice_mode:
            if user.hearts > 0:
                user.hearts -= 1
                heart_deducted = True
                if user.last_heart_lost_at is None:
                    user.last_heart_lost_at = utc_now()
            if user.hearts <= 0:
                user.hearts = 0
                session.status = "failed"

    attempt = ExerciseAttempt(
        session_id=session.id,
        exercise_id=exercise.id,
        attempt_number=prior_attempts_for_ex + 1,
        submitted_answer_json=json.dumps(req.answer),
        is_correct=result.is_correct,
        heart_deducted=heart_deducted,
        feedback_message=result.feedback_message,
        correct_display=result.correct_display,
        idempotency_key=req.idempotency_key,
    )
    db.add(attempt)
    db.commit()

    return AnswerResponse(
        is_correct=result.is_correct,
        correct_display=result.correct_display,
        feedback_message=result.feedback_message,
        hearts_remaining=user.hearts,
        session_status=session.status,  # type: ignore[arg-type]
    )


def complete_lesson(db: Session, user: User, session_id: str, timed: bool = False) -> CompleteLessonResponse:
    regenerate_hearts_if_due(db, user)

    session = db.scalar(
        select(LessonSession)
        .where(LessonSession.id == session_id, LessonSession.user_id == user.id)
        .options(selectinload(LessonSession.attempts))
    )
    if not session:
        raise HTTPException(status_code=404, detail="Lesson session not found")

    if session.status == "failed":
        raise HTTPException(status_code=409, detail="Cannot complete a failed session")

    lesson = db.scalar(select(Lesson).where(Lesson.id == session.lesson_id))
    if not lesson:
        raise HTTPException(status_code=404, detail="Lesson not found")

    required_ids = set(json.loads(session.exercise_ids_json))
    solved_ids = {att.exercise_id for att in session.attempts if att.is_correct}

    if session.status == "in_progress" and not required_ids.issubset(solved_ids):
        raise HTTPException(status_code=400, detail="Complete all exercises before finishing the lesson")

    total_attempts = session.correct_count + session.incorrect_count
    accuracy = round((session.correct_count / total_attempts) * 100) if total_attempts else 100

    # Idempotent return if already completed
    if session.status == "completed":
        summary = build_user_summary(db, user)
        return CompleteLessonResponse(
            session_id=session.id,
            xp_earned=session.xp_awarded,
            perfect_bonus=5 if session.perfect_bonus_awarded else 0,
            total_xp=summary.total_xp,
            weekly_xp=summary.weekly_xp,
            daily_xp_earned=summary.daily_xp_earned,
            daily_xp_goal=summary.daily_xp_goal,
            daily_goal_met=summary.daily_goal_met,
            accuracy_percent=accuracy,
            streak_incremented=False,
            new_streak=summary.current_streak,
            hearts_restored=0,
            hearts=summary.hearts,
            unlocked_lesson_id=None,
            newly_unlocked_achievements=[],
        )

    unlocked_lesson_id: int | None = None
    hearts_restored = 0

    if session.is_practice_mode:
        elapsed_seconds = (utc_now() - session.started_at).total_seconds()
        beat_timer = timed and elapsed_seconds <= 65
        base_xp = 20 if beat_timer else 10
        perfect_bonus = 5 if (beat_timer and session.incorrect_count == 0) else 0
        if user.hearts < user.max_hearts:
            user.hearts += 1
            hearts_restored = 1
            if user.hearts >= user.max_hearts:
                user.last_heart_lost_at = None
    else:
        prog = db.scalar(
            select(UserLessonProgress).where(
                UserLessonProgress.user_id == user.id,
                UserLessonProgress.lesson_id == lesson.id,
            )
        )
        was_already_completed = bool(prog and prog.status == "completed")
        base_xp = 10 if was_already_completed else lesson.xp_reward
        perfect_bonus = 5 if (session.incorrect_count == 0 and not was_already_completed) else 0

        if not prog:
            prog = UserLessonProgress(user_id=user.id, lesson_id=lesson.id, status="completed")
            db.add(prog)
        prog.status = "completed"
        prog.attempts_count += 1
        prog.best_accuracy = max(prog.best_accuracy, accuracy)
        prog.crown_level = max(prog.crown_level, 1)
        prog.completed_at = utc_now()

        next_lesson = db.scalar(select(Lesson).where(Lesson.global_order == lesson.global_order + 1))
        if next_lesson:
            next_prog = db.scalar(
                select(UserLessonProgress).where(
                    UserLessonProgress.user_id == user.id,
                    UserLessonProgress.lesson_id == next_lesson.id,
                )
            )
            if not next_prog:
                next_prog = UserLessonProgress(user_id=user.id, lesson_id=next_lesson.id, status="available")
                db.add(next_prog)
                unlocked_lesson_id = next_lesson.id
            elif next_prog.status == "locked":
                next_prog.status = "available"
                unlocked_lesson_id = next_lesson.id

    session.status = "completed"
    session.xp_awarded = base_xp + perfect_bonus
    session.perfect_bonus_awarded = perfect_bonus > 0
    session.completed_at = utc_now()

    streak_incremented, daily_xp_earned, daily_goal_met = record_xp_and_streak(
        db=db,
        user=user,
        session_id=session.id,
        base_xp=base_xp,
        perfect_bonus=perfect_bonus,
        accuracy_percent=accuracy,
        count_lesson_for_streak=True,
    )

    newly_unlocked = evaluate_achievements(
        db=db,
        user=user,
        is_perfect_lesson=(session.incorrect_count == 0 and not session.is_practice_mode),
    )

    db.commit()
    db.refresh(user)

    return CompleteLessonResponse(
        session_id=session.id,
        xp_earned=base_xp + perfect_bonus,
        perfect_bonus=perfect_bonus,
        total_xp=user.total_xp,
        weekly_xp=user.weekly_xp,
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
