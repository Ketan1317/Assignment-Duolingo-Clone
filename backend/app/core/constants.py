"""Centralized domain and gameplay constants.

All tunable values are documented as assumptions in README.md and docs/LLD.md.
"""

MAX_HEARTS: int = 5
CHAPTERS_PER_LEVEL: int = 7
HEART_REGEN_MINUTES: int = 30
REFILL_GEM_COST: int = 50

PRACTICE_LESSON_XP: int = 10
LEGENDARY_XP: int = 40
TIMED_PRACTICE_BONUS_XP: int = 10
TIMED_PRACTICE_SECONDS: int = 60
PERFECT_LESSON_BONUS_XP: int = 5

DAILY_GOAL_OPTIONS: tuple[int, ...] = (10, 20, 30, 50)

LEADERBOARD_DEFAULT_LIMIT: int = 25
LEADERBOARD_MAX_LIMIT: int = 100
LEAGUES = ("Bronze League", "Silver League", "Gold League", "Sapphire League", "Diamond League")
LEADERBOARD_PROMOTION_TOP_N: int = 3
LEADERBOARD_DEMOTION_MIN_TOTAL: int = 6
LEADERBOARD_DEMOTION_BOTTOM_N: int = 2

TYPO_MIN_LENGTH: int = 5
TYPO_MAX_LEVENSHTEIN: int = 1

DEFAULT_LEAGUE_NAME: str = "Silver League"

SPEECH_MIN_AUDIO_BYTES: int = 256
SPEECH_MAX_AUDIO_BYTES: int = 2 * 1024 * 1024
SPEECH_MAX_RECORDING_SECONDS: int = 10
SPEECH_PROBE_TIMEOUT_SECONDS: float = 5.0
SPEECH_MAX_TRANSCRIPTIONS_PER_ATTEMPT: int = 15
SPEECH_DAILY_TRANSCRIPTIONS_LIMIT: int = 100
SPEECH_MULTIPART_OVERHEAD_BYTES: int = 64 * 1024
SPEECH_MAX_REQUEST_BYTES: int = SPEECH_MAX_AUDIO_BYTES + SPEECH_MULTIPART_OVERHEAD_BYTES
SPEECH_REQUEST_TIMEOUT_SECONDS: float = 12.0
SPEECH_ALLOWED_CONTENT_TYPES: tuple[str, ...] = (
    "audio/webm",
    "audio/ogg",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/mp4",
    "audio/mpeg",
    "audio/mp3",
)
DEEPGRAM_COURSE_LANGUAGES: dict[str, str] = {
    "es": "es",
    "spanish": "es",
    "fr": "fr",
    "french": "fr",
    "de": "de",
    "german": "de",
    "en": "en",
    "english": "en",
    "ja": "ja",
    "japanese": "ja",
}
