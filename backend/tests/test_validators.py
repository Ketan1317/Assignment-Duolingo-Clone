from sqlalchemy import select

from app.models.course import Exercise
from app.services.validator_service import evaluate_answer


def test_type_answer_normalization_and_typo_tolerance(db_session):
    ex = db_session.scalar(
        select(Exercise).where(Exercise.exercise_type == "type_answer").order_by(Exercise.id).limit(1)
    )
    assert ex is not None
    # Lesson 1 type_answer accepted: ["Adiós", "Adios"]
    res_exact = evaluate_answer(ex, {"text": "  Adiós! "})
    assert res_exact.is_correct is True

    res_ascii = evaluate_answer(ex, {"text": "adios"})
    assert res_ascii.is_correct is True

    res_typo = evaluate_answer(ex, {"text": "adiox"})
    assert res_typo.is_correct is True

    res_wrong = evaluate_answer(ex, {"text": "completely wrong"})
    assert res_wrong.is_correct is False


def test_word_bank_order_and_duplicate_prevention(db_session):
    ex = db_session.scalar(
        select(Exercise).where(Exercise.exercise_type == "word_bank").order_by(Exercise.id).limit(1)
    )
    assert ex is not None
    by_text = {o.text: o.id for o in ex.options}
    res_ok = evaluate_answer(ex, {"option_ids": [by_text["Buenos"], by_text["días"], by_text["amigo"]]})
    assert res_ok.is_correct is True

    res_bad = evaluate_answer(ex, {"option_ids": [by_text["amigo"], by_text["Buenos"], by_text["días"]]})
    assert res_bad.is_correct is False
