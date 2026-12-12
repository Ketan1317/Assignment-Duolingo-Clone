import io
import json
import wave
from datetime import datetime, timedelta

import pytest
from sqlalchemy import select

from app.core.clock import OffsetClock
from app.core.config import settings
from app.core.constants import SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT
from app.core.dependencies import get_clock, get_speech_transcriber
from app.main import app
from app.models.course import Exercise, Lesson
from app.models.user import UserLessonProgress
from app.repositories.user_repo import UserRepository
from app.services.speech_service import SpeechTranscriptionResult


def _solve_payload(db_session, ex_dict):
    ex = db_session.get(Exercise, ex_dict["id"])
    assert ex is not None
    etype = ex.exercise_type
    if etype in ("multiple_choice", "fill_in_blank"):
        correct = next(o for o in ex.options if o.is_correct)
        return {"type": etype, "option_id": correct.id}
    if etype == "word_bank":
        expected_tokens = json.loads(ex.accepted_answers_json)[0]
        available = list(ex.options)
        ids = []
        for tok in expected_tokens:
            match = next(o for o in available if o.text == tok)
            available.remove(match)
            ids.append(match.id)
        return {"type": "word_bank", "option_ids": ids}
    if etype == "match_pairs":
        lefts = [o for o in ex.options if o.side == "left"]
        rights = {o.match_pair_key: o for o in ex.options if o.side == "right"}
        return {
            "type": "match_pairs",
            "pairs": [{"left_id": left.id, "right_id": rights[left.match_pair_key].id} for left in lefts],
        }
    if etype == "type_answer":
        return {"type": "type_answer", "text": json.loads(ex.accepted_answers_json)[0]}
    if etype == "speaking":
        return {"type": "speaking", "transcript": json.loads(ex.accepted_answers_json)[0]}
    raise AssertionError(f"Unknown type {etype}")


def _wav_audio(seconds=1):
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(8_000)
        wav_file.writeframes(b"\x00\x00" * 8_000 * seconds)
    return buffer.getvalue()


def test_jump_starts_only_level_openers_and_preserves_skipped_progress(client, db_session):
    def lesson_id(order):
        return db_session.scalar(select(Lesson.id).filter_by(global_order=order))

    def jump_to(order):
        return client.post(f"/api/lessons/{lesson_id(order)}/attempts?level_jump=true")

    assert client.get("/api/course/path").json()["current_level"] == 1
    for order in (2, 18, 25, 32, 39):
        assert jump_to(order).status_code == 403
    for order in (1, 24, 31, 38):
        assert jump_to(order).status_code == 200
    assert client.post(f"/api/lessons/{lesson_id(17)}/attempts").status_code == 403
    start = jump_to(17)
    assert start.status_code == 200
    jump = start.json()
    assert jump["lesson_id"] == lesson_id(17)

    next_id = lesson_id(18)
    previous_id = lesson_id(16)

    path = f"/api/attempts/{jump['session_id']}"
    for exercise in jump["exercises"]:
        response = client.post(
            path + "/answers",
            json={
                "exercise_id": exercise["id"],
                "answer": _solve_payload(db_session, exercise),
                "idempotency_key": f"level-jump-{exercise['id']}",
            },
        )
        assert response.json()["is_correct"]
    assert client.post(path + "/complete").json()["unlocked_lesson_id"] == next_id
    assert client.post(f"/api/lessons/{next_id}/attempts").status_code == 200
    assert client.post(f"/api/lessons/{previous_id}/attempts").status_code == 403
    assert client.get("/api/course/path").json()["current_level"] == 2
    assert jump_to(17).status_code == 200


@pytest.mark.parametrize("order", [13, 16, 23, 30, 37])
def test_expanded_course_unlocks_next_chapter_and_level(client, db_session, order):
    learner = UserRepository(db_session).get_default_learner()
    lesson = db_session.scalar(select(Lesson).filter_by(global_order=order))
    next_lesson = db_session.scalar(select(Lesson).filter_by(global_order=order + 1))
    assert learner is not None and lesson is not None and next_lesson is not None
    db_session.add(UserLessonProgress(user_id=learner.id, lesson_id=lesson.id, status="available"))
    db_session.commit()
    assert client.post(f"/api/lessons/{next_lesson.id}/attempts").status_code == 403
    attempt = client.post(f"/api/lessons/{lesson.id}/attempts").json()
    path = f"/api/attempts/{attempt['session_id']}"
    for ex in attempt["exercises"]:
        assert client.post(
            path + "/answers",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"chapter-boundary-{ex['id']}",
            },
        ).json()["is_correct"]
    completion = client.post(path + "/complete")
    assert completion.json()["unlocked_lesson_id"] == next_lesson.id
    assert client.post(f"/api/lessons/{next_lesson.id}/attempts").status_code == 200


@pytest.mark.parametrize("make_mistake", [False, True])
def test_listening_practice_awards_ten_xp_once(client, db_session, make_mistake):
    before = client.get("/api/me").json()
    start = client.post("/api/listening/attempts")
    assert start.status_code == 200
    challenge = start.json()
    exercises = challenge["exercises"]
    path = f"/api/attempts/{challenge['session_id']}"
    assert challenge["is_practice_mode"]
    assert len(exercises) == 5
    assert client.post(path + "/complete").status_code == 409
    normal = client.post("/api/lessons/1/attempts").json()
    assert {row["id"] for row in exercises}.isdisjoint(row["id"] for row in normal["exercises"])

    if make_mistake:
        first = exercises[0]
        solution = _solve_payload(db_session, first)
        wrong = next(option["id"] for option in first["options"] if option["id"] != solution["option_id"])
        feedback = client.post(
            path + "/answers",
            json={
                "exercise_id": first["id"],
                "answer": {"type": "multiple_choice", "option_id": wrong},
                "idempotency_key": "wrong-listening-answer",
            },
        ).json()
        assert not feedback["is_correct"]
        assert feedback["hearts_remaining"] == before["hearts"]

    for exercise in exercises:
        assert exercise["prompt_text"] == ""
        assert exercise["prompt_audio_text"]
        assert len(exercise["options"]) == 2
        assert all("is_correct" not in option for option in exercise["options"])
        answer = client.post(
            path + "/answers",
            json={
                "exercise_id": exercise["id"],
                "answer": _solve_payload(db_session, exercise),
                "idempotency_key": f"listening-answer-{exercise['id']}",
            },
        )
        assert answer.json()["is_correct"]

    resumed = client.get(path).json()
    assert resumed["lesson_title"] == challenge["lesson_title"]
    assert len(resumed["completed_exercise_ids"]) == 5
    completion = client.post(path + "/complete").json()
    assert completion["xp_earned"] == 10
    assert completion["hearts_restored"] == 0
    assert completion["total_xp"] == before["total_xp"] + 10
    assert client.post(path + "/complete").json()["total_xp"] == completion["total_xp"]


def test_locked_lesson_returns_canonical_error_envelope(client):
    resp = client.post("/api/lessons/6/attempts")
    assert resp.status_code == 403
    body = resp.json()
    assert body["error"]["code"] == "LESSON_LOCKED"


def test_missing_lesson_returns_404_error_envelope(client):
    resp = client.post("/api/lessons/9999/attempts")
    assert resp.status_code == 404
    assert resp.json()["error"]["code"] == "NOT_FOUND"


def test_repeated_answers_cannot_replace_unsolved_exercises(client, db_session):
    lesson = client.post("/api/lessons/5/attempts").json()
    path = f"/api/attempts/{lesson['session_id']}"
    first, *remaining = lesson["exercises"]
    before = client.get("/api/me").json()

    def solve(exercise: dict, index: int) -> None:
        response = client.post(
            f"{path}/answers",
            json={
                "exercise_id": exercise["id"],
                "answer": _solve_payload(db_session, exercise),
                "idempotency_key": f"submission-{index}",
            },
        )
        assert response.json()["is_correct"] is True

    for index in range(len(lesson["exercises"])):
        solve(first, index)

    rejected = client.post(f"{path}/complete")
    assert rejected.status_code == 409
    assert rejected.json()["error"]["code"] == "ATTEMPT_NOT_ACTIVE"
    assert client.get("/api/me").json()["total_xp"] == before["total_xp"]
    assert client.post("/api/lessons/6/attempts").status_code == 403

    for index, exercise in enumerate(remaining, start=len(lesson["exercises"])):
        solve(exercise, index)
    assert client.post(f"{path}/complete").status_code == 200


def test_full_lesson_completion_idempotency_and_unlock(client, db_session):
    start = client.post("/api/lessons/5/attempts")
    assert start.status_code == 200
    data = start.json()
    attempt_id = data["session_id"]

    # Ensure server never leaks is_correct before submission
    assert "is_correct" not in data["exercises"][0]["options"][0]
    assert "X-Request-Id" in start.headers

    for ex in data["exercises"]:
        ans = client.post(
            f"/api/attempts/{attempt_id}/answers",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"attempt-key-{ex['id']}",
            },
        )
        assert ans.status_code == 200
        assert ans.json()["is_correct"] is True

    comp1 = client.post(f"/api/attempts/{attempt_id}/complete")
    assert comp1.status_code == 200
    c1 = comp1.json()
    assert c1["xp_earned"] == 20  # 15 base + 5 perfect
    assert c1["total_xp"] == 360
    assert c1["daily_goal_met"] is True
    assert c1["streak_incremented"] is True
    assert c1["new_streak"] == 4
    assert c1["unlocked_lesson_id"] == 6

    # Duplicate completion NEVER awards double XP
    comp2 = client.post(f"/api/attempts/{attempt_id}/complete")
    assert comp2.status_code == 200
    assert comp2.json()["total_xp"] == 360
    assert comp2.json()["streak_incremented"] is False

    # Lesson 6 is unlocked on /api/course/path
    path = client.get("/api/course/path").json()
    unlocked = path["units"][1]["skills"][0]["lessons"][1]
    assert unlocked["id"] == 6
    assert unlocked["status"] == "available"


def test_duplicate_wrong_answer_idempotency_and_out_of_hearts(client, db_session):
    start = client.post("/api/lessons/3/attempts").json()
    attempt_id = start["session_id"]
    mc = start["exercises"][0]
    ex_model = db_session.get(Exercise, mc["id"])
    assert ex_model is not None
    wrong_opt = next(o for o in ex_model.options if not o.is_correct)

    # Submit wrong answer twice with SAME idempotency_key -> only 1 heart lost (4 -> 3)
    for _ in range(2):
        r = client.post(
            f"/api/attempts/{attempt_id}/answers",
            json={
                "exercise_id": mc["id"],
                "answer": {"type": "multiple_choice", "option_id": wrong_opt.id},
                "idempotency_key": "dup-wrong-1",
            },
        )
        assert r.status_code == 200
        assert r.json()["is_correct"] is False
        assert r.json()["hearts_remaining"] == 3

    # Lose remaining 3 hearts with distinct keys -> attempt fails at 0
    for idx in range(3):
        r = client.post(
            f"/api/attempts/{attempt_id}/answers",
            json={
                "exercise_id": mc["id"],
                "answer": {"type": "multiple_choice", "option_id": wrong_opt.id},
                "idempotency_key": f"drain-{idx}",
            },
        )
        assert r.status_code == 200

    assert r.json()["hearts_remaining"] == 0
    assert r.json()["session_status"] == "failed"

    # Answers on failed attempt are rejected with ATTEMPT_NOT_ACTIVE
    after_fail = client.post(
        f"/api/attempts/{attempt_id}/answers",
        json={
            "exercise_id": mc["id"],
            "answer": {"type": "multiple_choice", "option_id": wrong_opt.id},
            "idempotency_key": "after-fail",
        },
    )
    assert after_fail.status_code == 409
    assert after_fail.json()["error"]["code"] == "ATTEMPT_NOT_ACTIVE"

    # Starting a new standard lesson at 0 hearts is blocked with 409 OUT_OF_HEARTS
    blocked = client.post("/api/lessons/3/attempts")
    assert blocked.status_code == 409
    assert blocked.json()["error"]["code"] == "OUT_OF_HEARTS"

    # Practice session works at 0 hearts and restores +1 heart
    prac = client.post("/api/practice/attempts")
    assert prac.status_code == 200
    pdata = prac.json()
    for ex in pdata["exercises"]:
        client.post(
            f"/api/attempts/{pdata['session_id']}/answers",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"prac-key-{ex['id']}",
            },
        )
    pcomp = client.post(f"/api/attempts/{pdata['session_id']}/complete?timed=true").json()
    assert pcomp["xp_earned"] == 15
    assert pcomp["hearts"] == 1
    assert pcomp["hearts_restored"] == 1
    repeated = client.post(f"/api/attempts/{pdata['session_id']}/complete")
    assert repeated.status_code == 200
    assert repeated.json()["hearts_restored"] == 0
    assert repeated.json()["hearts"] == 1


def test_dev_clock_streak_advancement_and_gap_reset(client, db_session):
    me1 = client.get("/api/me").json()
    assert me1["current_streak"] == 3

    # Shift +2 days via /api/dev/clock -> creates a 2-day gap -> streak resets to 1 on completion
    shifted = client.post("/api/dev/clock", json={"offset_days": 2})
    assert shifted.status_code == 200

    start = client.post("/api/lessons/3/attempts").json()
    for ex in start["exercises"]:
        client.post(
            f"/api/attempts/{start['session_id']}/answers",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"clock-key-{ex['id']}",
            },
        )
    comp = client.post(f"/api/attempts/{start['session_id']}/complete").json()
    assert comp["streak_incremented"] is True
    assert comp["new_streak"] == 1


def test_clock_di_override_drives_lazy_heart_regen(client):
    me_now = client.get("/api/me").json()
    assert me_now["hearts"] == 4  # seeded lost 10m ago

    # Override injected Clock +25 minutes -> 35m total elapsed -> +1 heart regenerated (4 -> 5)
    app.dependency_overrides[get_clock] = lambda: OffsetClock(delta=timedelta(minutes=25))
    try:
        me_later = client.get("/api/me").json()
        assert me_later["hearts"] == 5
        assert me_later["next_heart_at"] is None
    finally:
        app.dependency_overrides.pop(get_clock, None)


def test_timed_practice_deadline(client, db_session):
    start = datetime(2026, 12, 12, 12)

    def advance(seconds: int) -> None:
        app.dependency_overrides[get_clock] = lambda: OffsetClock(
            base_utc=start, delta=timedelta(seconds=seconds)
        )

    advance(0)
    before = client.get("/api/me").json()["total_xp"]
    practice = client.post("/api/practice/attempts?timed=true").json()
    path = f"/api/attempts/{practice['session_id']}"
    exercise = practice["exercises"][0]
    payload = {
        "exercise_id": exercise["id"],
        "answer": _solve_payload(db_session, exercise),
        "idempotency_key": "deadline-check",
    }
    advance(59)
    assert client.get(path).json()["time_limit_seconds"] == 1
    advance(60)
    assert client.post(path + "/answers", json=payload).status_code == 409
    assert client.get(path).status_code == 409
    assert client.post(path + "/complete").status_code == 409
    assert client.get("/api/me").json()["total_xp"] == before


@pytest.mark.parametrize("late", [False, True])
def test_timed_bonus_and_replay(client, db_session, late):
    practice = client.post("/api/practice/attempts?timed=true").json()
    path = f"/api/attempts/{practice['session_id']}"
    for exercise in practice["exercises"]:
        answer = client.post(
            path + "/answers",
            json={
                "exercise_id": exercise["id"],
                "answer": _solve_payload(db_session, exercise),
                "idempotency_key": f"timed-answer-{exercise['id']}",
            },
        )
        assert answer.json()["is_correct"]
    if late:
        before = client.get("/api/me").json()["total_xp"]
        app.dependency_overrides[get_clock] = lambda: OffsetClock(delta=timedelta(minutes=2))
        response = client.post(path + "/complete?timed=false")
        assert response.status_code == 409
        assert response.json()["error"]["code"] == "ATTEMPT_NOT_ACTIVE"
        assert client.get("/api/me").json()["total_xp"] == before
        return

    result = client.post(path + "/complete?timed=false").json()
    assert result["xp_earned"] == 25
    app.dependency_overrides[get_clock] = lambda: OffsetClock(delta=timedelta(minutes=2))
    assert client.post(path + "/complete").json()["total_xp"] == result["total_xp"]


def test_deepgram_speech_transcription_limits_and_skip(client):
    class FakeTranscriber:
        def __init__(self) -> None:
            self.calls: list[tuple[str, str, str]] = []

        def transcribe(self, audio_bytes: bytes, content_type: str, model: str, language: str):
            self.calls.append((content_type, model, language))
            return SpeechTranscriptionResult(
                transcript="Un café, por favor.",
                confidence=0.98,
                language=language,
                model=model,
            )

    fake = FakeTranscriber()
    app.dependency_overrides[get_speech_transcriber] = lambda: fake

    lesson = client.post("/api/lessons/3/attempts").json()
    session_id = lesson["session_id"]
    speaking_ex = next(ex for ex in lesson["exercises"] if ex["exercise_type"] == "speaking")

    # Reject empty audio cleanly
    empty_resp = client.post(
        f"/api/attempts/{session_id}/speech/transcribe",
        data={"exercise_id": str(speaking_ex["id"])},
        files={"audio": ("clip.webm", b"tiny", "audio/webm")},
    )
    assert empty_resp.status_code == 422
    assert empty_resp.json()["error"]["code"] == "SPEECH_EMPTY_AUDIO"

    # Valid audio uses Spanish nova-2 and returns transcript
    valid_audio = _wav_audio()
    ok_resp = client.post(
        f"/api/attempts/{session_id}/speech/transcribe",
        data={"exercise_id": str(speaking_ex["id"])},
        files={"audio": ("clip.wav", valid_audio, "audio/wav")},
    )
    assert ok_resp.status_code == 200
    body = ok_resp.json()
    assert body["transcript"] == "Un café, por favor."
    assert body["language"] == "es"
    assert body["model"] == "nova-2"
    assert body["remaining_attempts"] == SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT - 1
    assert fake.calls[0] == ("audio/wav", "nova-2", "es")

    # Enforce per-attempt transcription cap cleanly
    for _ in range(SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT - 1):
        r = client.post(
            f"/api/attempts/{session_id}/speech/transcribe",
            data={"exercise_id": str(speaking_ex["id"])},
            files={"audio": ("clip.wav", valid_audio, "audio/wav")},
        )
        assert r.status_code == 200

    capped = client.post(
        f"/api/attempts/{session_id}/speech/transcribe",
        data={"exercise_id": str(speaking_ex["id"])},
        files={"audio": ("clip.wav", valid_audio, "audio/wav")},
    )
    assert capped.status_code == 429
    assert capped.json()["error"]["code"] == "SPEECH_RATE_LIMIT"

    # Can't speak now drops speaking exercise cleanly so learner isn't blocked
    skip_resp = client.post(f"/api/attempts/{session_id}/speaking/{speaking_ex['id']}/skip")
    assert skip_resp.status_code == 200
    assert skip_resp.json()["skipped"] is True

    resumed = client.get(f"/api/attempts/{session_id}").json()
    assert all(ex["id"] != speaking_ex["id"] for ex in resumed["exercises"])


def test_speech_daily_budget_stops_provider_calls(monkeypatch, client):
    class FakeTranscriber:
        def __init__(self) -> None:
            self.calls = 0

        def transcribe(self, audio_bytes: bytes, content_type: str, model: str, language: str):
            self.calls += 1
            return SpeechTranscriptionResult(
                transcript="Un café, por favor.",
                confidence=0.98,
                language=language,
                model=model,
            )

    fake = FakeTranscriber()
    monkeypatch.setattr(settings, "speech_daily_transcription_limit", 1)
    app.dependency_overrides[get_speech_transcriber] = lambda: fake
    try:
        lesson = client.post("/api/lessons/3/attempts").json()
        speaking_ex = next(ex for ex in lesson["exercises"] if ex["exercise_type"] == "speaking")
        payload = {
            "data": {"exercise_id": str(speaking_ex["id"])},
            "files": {"audio": ("clip.wav", _wav_audio(), "audio/wav")},
        }
        first = client.post(
            f"/api/attempts/{lesson['session_id']}/speech/transcribe",
            **payload,
        )
        second = client.post(
            f"/api/attempts/{lesson['session_id']}/speech/transcribe",
            **payload,
        )
    finally:
        app.dependency_overrides.pop(get_speech_transcriber, None)

    assert first.status_code == 200
    assert second.status_code == 429
    assert second.json()["error"]["code"] == "SPEECH_RATE_LIMIT"
    assert fake.calls == 1


def test_failed_provider_calls_consume_learner_budget_across_attempts(client, monkeypatch):
    from app.core.errors import SpeechProviderError

    class UnavailableTranscriber:
        calls = 0

        def transcribe(self, audio_bytes, content_type, model, language):
            self.calls += 1
            raise SpeechProviderError()

    fake = UnavailableTranscriber()
    monkeypatch.setattr(settings, "speech_learner_daily_limit", 1)
    monkeypatch.setattr(settings, "speech_daily_transcription_limit", 3)
    app.dependency_overrides[get_speech_transcriber] = lambda: fake

    def transcribe():
        attempt = client.post("/api/lessons/1/attempts").json()
        exercise = next(ex for ex in attempt["exercises"] if ex["exercise_type"] == "speaking")
        return client.post(
            f"/api/attempts/{attempt['session_id']}/speech/transcribe",
            data={"exercise_id": str(exercise["id"])},
            files={"audio": ("clip.wav", _wav_audio(), "audio/wav")},
        )

    assert transcribe().status_code == 502
    blocked = transcribe()
    assert blocked.status_code == 429
    assert blocked.json()["error"]["code"] == "SPEECH_RATE_LIMIT"
    assert fake.calls == 1


def test_legendary_skill_requires_completion_and_awards_once(client, db_session):
    assert client.post("/api/lessons/5/attempts?legendary=true").status_code == 403

    def start():
        response = client.post("/api/lessons/1/attempts?legendary=true")
        assert response.status_code == 200
        return response.json()

    first = start()
    spare = start()
    assert first["lesson_type"] == "legendary"
    for attempt in (first, spare):
        path = f"/api/attempts/{attempt['session_id']}"
        for exercise in attempt["exercises"]:
            assert exercise["hint_text"] is None
            assert exercise["prompt_audio_text"] is None
            response = client.post(
                path + "/answers",
                json={
                    "exercise_id": exercise["id"],
                    "answer": _solve_payload(db_session, exercise),
                    "idempotency_key": f"legendary-{exercise['id']}",
                },
            )
            assert response.json()["is_correct"]
        completion = client.post(path + "/complete")
        if attempt is first:
            assert completion.json()["xp_earned"] == 40
            assert client.post(path + "/complete").json()["total_xp"] == completion.json()["total_xp"]
        else:
            assert completion.status_code == 409
    assert client.post("/api/lessons/1/attempts?legendary=true").status_code == 409


def test_abandoned_timed_attempt_cannot_complete(client):
    start = client.post("/api/practice/attempts?timed=true").json()
    path = f"/api/attempts/{start['session_id']}"
    assert client.post(path + "/abandon").json() == {"abandoned": True}
    assert client.post(path + "/abandon").status_code == 200
    assert client.get(path).json()["status"] == "abandoned"
    assert client.post(path + "/complete").status_code == 409


def test_legendary_wrong_answer_ends_attempt_without_charging_heart(client, db_session):
    start = client.post("/api/lessons/1/attempts?legendary=true").json()
    exercise = next(row for row in start["exercises"] if row["exercise_type"] == "type_answer")
    answer = _solve_payload(db_session, exercise)
    answer["text"] = "intentionally completely unrelated"
    path = f"/api/attempts/{start['session_id']}"
    result = client.post(
        path + "/answers",
        json={
            "exercise_id": exercise["id"],
            "answer": answer,
            "idempotency_key": "legendary-wrong-answer",
        },
    ).json()
    assert result["session_status"] == "failed"
    assert result["hearts_remaining"] == start["hearts"]
    assert client.post(path + "/complete").status_code == 409
