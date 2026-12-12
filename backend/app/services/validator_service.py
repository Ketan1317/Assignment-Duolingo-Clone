import json
import re
import unicodedata
from dataclasses import dataclass

from fastapi import HTTPException

from app.models.course import Exercise


@dataclass
class ValidationResult:
    is_correct: bool
    correct_display: str
    feedback_message: str


def _normalize_text(value: str) -> str:
    text = unicodedata.normalize("NFC", value).strip().lower()
    text = re.sub(r"[.,!?¡¿'\"“”]+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def _strip_accents(value: str) -> str:
    nfkd = unicodedata.normalize("NFKD", value)
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def _levenshtein(a: str, b: str) -> int:
    if a == b:
        return 0
    if not a:
        return len(b)
    if not b:
        return len(a)
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, start=1):
        curr = [i]
        for j, cb in enumerate(b, start=1):
            cost = 0 if ca == cb else 1
            curr.append(min(curr[-1] + 1, prev[j] + 1, prev[j - 1] + cost))
        prev = curr
    return prev[-1]


def evaluate_answer(exercise: Exercise, answer_payload: dict) -> ValidationResult:
    """Validate a learner's submission server-side across all 5 exercise types."""
    accepted: list = json.loads(exercise.accepted_answers_json)
    options_by_id = {opt.id: opt for opt in exercise.options}

    if exercise.exercise_type in ("multiple_choice", "fill_in_blank"):
        option_id = answer_payload.get("option_id")
        if not isinstance(option_id, int) or option_id not in options_by_id:
            raise HTTPException(status_code=422, detail="Invalid option_id for exercise")

        chosen = options_by_id[option_id]
        correct_opts = [opt.text for opt in exercise.options if opt.is_correct]
        correct_display = correct_opts[0] if correct_opts else (accepted[0] if accepted else "")
        if chosen.is_correct:
            return ValidationResult(True, correct_display, "Awesome!")
        return ValidationResult(False, correct_display, f"Correct solution: {correct_display}")

    if exercise.exercise_type == "word_bank":
        option_ids = answer_payload.get("option_ids")
        if not isinstance(option_ids, list) or not option_ids or not all(isinstance(x, int) for x in option_ids):
            raise HTTPException(status_code=422, detail="option_ids must be a non-empty list of integers")
        if len(set(option_ids)) != len(option_ids):
            raise HTTPException(status_code=422, detail="Duplicate tile IDs in submission")

        chosen_tokens: list[str] = []
        for oid in option_ids:
            if oid not in options_by_id:
                raise HTTPException(status_code=422, detail="Invalid word bank option_id")
            chosen_tokens.append(options_by_id[oid].text)

        submitted_sentence = _normalize_text(" ".join(chosen_tokens))
        canonical_display = " ".join(accepted[0]) if accepted and isinstance(accepted[0], list) else str(accepted[0])

        for variant in accepted:
            variant_str = " ".join(variant) if isinstance(variant, list) else str(variant)
            if submitted_sentence == _normalize_text(variant_str):
                return ValidationResult(True, canonical_display, "Great job!")

        return ValidationResult(False, canonical_display, f"Correct solution: {canonical_display}")

    if exercise.exercise_type == "match_pairs":
        pairs = answer_payload.get("pairs")
        if not isinstance(pairs, list) or not pairs:
            raise HTTPException(status_code=422, detail="pairs must be a non-empty list")

        left_opts = {opt.id: opt for opt in exercise.options if opt.side == "left"}
        right_opts = {opt.id: opt for opt in exercise.options if opt.side == "right"}
        expected_pair_count = len(left_opts)

        if len(pairs) != expected_pair_count:
            return ValidationResult(False, "All pairs must be matched", "Complete all matching pairs")

        seen_left: set[int] = set()
        seen_right: set[int] = set()
        all_match = True
        for item in pairs:
            lid = item.get("left_id") if isinstance(item, dict) else None
            rid = item.get("right_id") if isinstance(item, dict) else None
            if lid not in left_opts or rid not in right_opts or lid in seen_left or rid in seen_right:
                raise HTTPException(status_code=422, detail="Invalid pair IDs in match_pairs submission")
            seen_left.add(lid)
            seen_right.add(rid)
            if left_opts[lid].match_pair_key != right_opts[rid].match_pair_key:
                all_match = False

        if all_match and not answer_payload.get("had_mistakes", False):
            return ValidationResult(True, "All pairs matched!", "Nicely done!")
        if all_match:
            return ValidationResult(False, "Matched with mistakes", "Watch out for tricky pairs!")
        return ValidationResult(False, "Incorrect pairs", "Check the matching pairs carefully")

    if exercise.exercise_type == "type_answer":
        raw_text = answer_payload.get("text")
        if not isinstance(raw_text, str) or not raw_text.strip():
            raise HTTPException(status_code=422, detail="text answer cannot be empty")

        submitted_norm = _normalize_text(raw_text)
        submitted_ascii = _strip_accents(submitted_norm)
        canonical_display = str(accepted[0])

        for variant in accepted:
            target_norm = _normalize_text(str(variant))
            if submitted_norm == target_norm:
                return ValidationResult(True, canonical_display, "Excellent!")

        for variant in accepted:
            target_norm = _normalize_text(str(variant))
            if submitted_ascii == _strip_accents(target_norm):
                return ValidationResult(True, canonical_display, f"Pay attention to the accents: {canonical_display}")

        for variant in accepted:
            target_ascii = _strip_accents(_normalize_text(str(variant)))
            if len(target_ascii) >= 5 and _levenshtein(submitted_ascii, target_ascii) <= 1:
                return ValidationResult(True, canonical_display, f"You have a small typo: {canonical_display}")

        return ValidationResult(False, canonical_display, f"Correct solution: {canonical_display}")

    raise HTTPException(status_code=400, detail=f"Unsupported exercise type: {exercise.exercise_type}")
