import io
import wave

import pytest
from pydantic import ValidationError
from sqlalchemy import select

from app.core.constants import SPEECH_MAX_RECORDING_SECONDS
from app.core.errors import SpeechValidationError
from app.models.course import Exercise
from app.schemas.lesson import (
    FillInBlankAnswerPayload,
    MatchPairItem,
    MatchPairsAnswerPayload,
    MultipleChoiceAnswerPayload,
    SpeakingAnswerPayload,
    TypeAnswerPayload,
    WordBankAnswerPayload,
)
from app.services.audio_validation import get_audio_duration_seconds
from app.services.exercise_checkers import evaluate_answer, normalize_text
from app.services.speech_service import resolve_course_speech_params


def _wav_audio(seconds: int) -> bytes:
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(8_000)
        wav_file.writeframes(b"\x00\x00" * 8_000 * seconds)
    return buffer.getvalue()


def test_shared_normalization_edge_cases():
    assert normalize_text("  ¡Buenos   Días, amigo! ") == "buenos días amigo"
    assert normalize_text("¿Dónde?") == "dónde"


def test_type_answer_normalization_and_typo_tolerance(db_session):
    ex = db_session.scalar(
        select(Exercise).where(Exercise.exercise_type == "type_answer").order_by(Exercise.id).limit(1)
    )
    assert ex is not None
    assert evaluate_answer(ex, TypeAnswerPayload(type="type_answer", text="  Adiós! ")).is_correct is True
    assert evaluate_answer(ex, TypeAnswerPayload(type="type_answer", text="adios")).is_correct is True
    assert evaluate_answer(ex, TypeAnswerPayload(type="type_answer", text="adiox")).is_correct is True
    assert (
        evaluate_answer(ex, TypeAnswerPayload(type="type_answer", text="completely wrong")).is_correct
        is False
    )


def test_word_bank_order_and_duplicate_prevention(db_session):
    ex = db_session.scalar(
        select(Exercise).where(Exercise.exercise_type == "word_bank").order_by(Exercise.id).limit(1)
    )
    assert ex is not None
    by_text = {o.text: o.id for o in ex.options}

    res_ok = evaluate_answer(
        ex,
        WordBankAnswerPayload(
            type="word_bank", option_ids=[by_text["Buenos"], by_text["días"], by_text["amigo"]]
        ),
    )
    assert res_ok.is_correct is True

    res_bad = evaluate_answer(
        ex,
        WordBankAnswerPayload(
            type="word_bank", option_ids=[by_text["amigo"], by_text["Buenos"], by_text["días"]]
        ),
    )
    assert res_bad.is_correct is False


def test_multiple_choice_fill_in_blank_and_match_pairs_checkers(db_session):
    mc = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "multiple_choice").limit(1))
    assert mc is not None
    mc_correct = next(o for o in mc.options if o.is_correct)
    mc_wrong = next(o for o in mc.options if not o.is_correct)
    assert (
        evaluate_answer(
            mc, MultipleChoiceAnswerPayload(type="multiple_choice", option_id=mc_correct.id)
        ).is_correct
        is True
    )
    assert (
        evaluate_answer(
            mc, MultipleChoiceAnswerPayload(type="multiple_choice", option_id=mc_wrong.id)
        ).is_correct
        is False
    )

    fitb = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "fill_in_blank").limit(1))
    assert fitb is not None
    correct_fitb = next(o for o in fitb.options if o.is_correct)
    assert (
        evaluate_answer(
            fitb, FillInBlankAnswerPayload(type="fill_in_blank", option_id=correct_fitb.id)
        ).is_correct
        is True
    )

    mp = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "match_pairs").limit(1))
    assert mp is not None
    lefts = [o for o in mp.options if o.side == "left"]
    rights = {o.match_pair_key: o for o in mp.options if o.side == "right"}
    pairs = [MatchPairItem(left_id=left.id, right_id=rights[left.match_pair_key].id) for left in lefts]
    assert evaluate_answer(mp, MatchPairsAnswerPayload(type="match_pairs", pairs=pairs)).is_correct is True
    pairs[0].right_id, pairs[1].right_id = pairs[1].right_id, pairs[0].right_id
    result = evaluate_answer(mp, MatchPairsAnswerPayload(type="match_pairs", pairs=pairs))
    assert not result.is_correct
    assert lefts[0].text in result.correct_display
    assert rights[lefts[0].match_pair_key].text in result.correct_display


def test_invalid_stored_answers_fail_before_grading(db_session):
    exercise = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "type_answer"))
    exercise.accepted_answers_json = '[["nested"]]'
    with pytest.raises(ValidationError):
        evaluate_answer(exercise, TypeAnswerPayload(type="type_answer", text="nested"))


def test_speaking_checker_punctuation_accents_and_variations(db_session):
    sp = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "speaking").limit(1))
    assert sp is not None
    assert (
        evaluate_answer(sp, SpeakingAnswerPayload(type="speaking", transcript="Buenos días.")).is_correct
        is True
    )
    assert (
        evaluate_answer(sp, SpeakingAnswerPayload(type="speaking", transcript="buenos dias")).is_correct
        is True
    )
    assert (
        evaluate_answer(sp, SpeakingAnswerPayload(type="speaking", transcript="gato negro")).is_correct
        is False
    )


def test_course_speech_model_and_language_mapping():
    assert resolve_course_speech_params("es", "Spanish") == ("nova-2", "es")
    assert resolve_course_speech_params("fr", "French") == ("nova-2", "fr")
    assert resolve_course_speech_params(None, None) == ("nova-2", "es")


def test_audio_validation_checks_signature_and_real_duration():
    assert get_audio_duration_seconds(_wav_audio(1), "audio/wav") == pytest.approx(1.0)

    with pytest.raises(SpeechValidationError) as invalid:
        get_audio_duration_seconds(b"not-a-wave-file", "audio/wav")
    assert invalid.value.code == "SPEECH_INVALID_AUDIO"

    with pytest.raises(SpeechValidationError) as too_long:
        get_audio_duration_seconds(_wav_audio(SPEECH_MAX_RECORDING_SECONDS + 1), "audio/wav")
    assert too_long.value.code == "SPEECH_AUDIO_TOO_LONG"
