"""Shared answer text normalization and fuzzy distance helpers."""

import re
import unicodedata


def normalize_text(value: str) -> str:
    """Normalize NFC Unicode, lowercase, trim, strip punctuation, and collapse whitespace."""
    text = unicodedata.normalize("NFC", value).strip().lower()
    text = re.sub(r"[.,!?¡¿'\"“”]+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def strip_accents(value: str) -> str:
    """Remove combining diacritical marks for accent-tolerant comparison."""
    nfkd = unicodedata.normalize("NFKD", value)
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def levenshtein_distance(a: str, b: str) -> int:
    """Compute edit distance for gentle typo forgiveness on typed answers."""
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
