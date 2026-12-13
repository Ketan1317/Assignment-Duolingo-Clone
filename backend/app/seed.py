import json
import logging
from datetime import date, datetime, timedelta
from typing import Any

from pydantic import TypeAdapter
from sqlalchemy import func, select
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.orm import Session

from app.chapter_content import CHAPTER_CONTENT
from app.core.clock import SystemClock, utc_to_local_date
from app.core.database import SessionLocal
from app.models.course import Course, Exercise, ExerciseOption, Lesson, Skill, Unit
from app.models.gamification import Achievement, DailyActivity, SystemClockState, UserAchievement
from app.models.user import User, UserLessonProgress
from app.schemas.lesson import (
    SeedExercisePayload,
    SeedMatchPairsExercise,
    SeedMultipleChoiceExercise,
    SeedMultipleChoiceOption,
    SeedSpeakingExercise,
    SeedTypeAnswerExercise,
    SeedWordBankExercise,
)

logger = logging.getLogger("duolingo.seed")
_SEED_EXERCISE_ADAPTER: TypeAdapter[SeedExercisePayload] = TypeAdapter(SeedExercisePayload)


def _mc(
    lesson_id: int,
    order: int,
    instruction: str,
    prompt: str,
    options: list[tuple[str, bool, str | None]],
    audio: str | None = None,
) -> Exercise:
    ex = Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="multiple_choice",
        prompt_instruction=instruction,
        prompt_text=prompt,
        prompt_audio_text=audio,
        accepted_answers_json=json.dumps([t for t, ok, _ in options if ok]),
    )
    for idx, (text, ok, icon) in enumerate(options, start=1):
        ex.options.append(ExerciseOption(order_index=idx, text=text, is_correct=ok, icon_hint=icon))
    return ex


def _wb(
    lesson_id: int,
    order: int,
    instruction: str,
    prompt: str,
    answer_tokens: list[str],
    distractors: list[str],
    audio: str | None = None,
) -> Exercise:
    pool = answer_tokens + distractors
    # Deterministic interleaved order so tiles aren't already in solution order
    shuffled = sorted(enumerate(pool), key=lambda item: (len(item[1]) * 7 + item[0] * 13) % 19)
    ex = Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="word_bank",
        prompt_instruction=instruction,
        prompt_text=prompt,
        prompt_audio_text=audio,
        accepted_answers_json=json.dumps([answer_tokens]),
    )
    for idx, (_, token) in enumerate(shuffled, start=1):
        ex.options.append(ExerciseOption(order_index=idx, text=token, is_correct=(token in answer_tokens)))
    return ex


def _fitb(
    lesson_id: int,
    order: int,
    prompt: str,
    hint: str,
    options: list[tuple[str, bool]],
    audio: str | None = None,
) -> Exercise:
    ex = Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="fill_in_blank",
        prompt_instruction="Complete the sentence",
        prompt_text=prompt,
        prompt_audio_text=audio,
        hint_text=hint,
        accepted_answers_json=json.dumps([t for t, ok in options if ok]),
    )
    for idx, (text, ok) in enumerate(options, start=1):
        ex.options.append(ExerciseOption(order_index=idx, text=text, is_correct=ok))
    return ex


def _mp(lesson_id: int, order: int, pairs: list[tuple[str, str]]) -> Exercise:
    ex = Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="match_pairs",
        prompt_instruction="Select the matching pairs",
        prompt_text="Tap each Spanish word and its English meaning.",
        accepted_answers_json=json.dumps(
            [{"left": left_word, "right": right_word} for left_word, right_word in pairs]
        ),
    )
    idx = 1
    for key_idx, (left_text, right_text) in enumerate(pairs, start=1):
        key = f"pair_{key_idx}"
        ex.options.append(ExerciseOption(order_index=idx, text=left_text, side="left", match_pair_key=key))
        idx += 1
        ex.options.append(ExerciseOption(order_index=idx, text=right_text, side="right", match_pair_key=key))
        idx += 1
    return ex


def _ta(
    lesson_id: int,
    order: int,
    instruction: str,
    prompt: str,
    accepted: list[str],
    hint: str | None = None,
    audio: str | None = None,
) -> Exercise:
    return Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="type_answer",
        prompt_instruction=instruction,
        prompt_text=prompt,
        prompt_audio_text=audio,
        hint_text=hint,
        accepted_answers_json=json.dumps(accepted),
    )


def _sp(
    lesson_id: int,
    order: int,
    prompt: str,
    accepted: list[str],
    hint: str,
) -> Exercise:
    return Exercise(
        lesson_id=lesson_id,
        order_index=order,
        exercise_type="speaking",
        prompt_instruction="Speak this sentence",
        prompt_text=prompt,
        prompt_audio_text=prompt,
        hint_text=hint,
        accepted_answers_json=json.dumps(accepted),
    )


SPEAKING_BY_LESSON_GLOBAL: dict[int, tuple[str, list[str], str]] = {
    1: ("Buenos días", ["Buenos días", "Buenos dias"], "Good morning"),
    3: (
        "Un café, por favor",
        ["Un café, por favor", "Un cafe por favor", "Por favor un café"],
        "A coffee, please",
    ),
    5: ("Tengo dos hermanos", ["Tengo dos hermanos", "Tengo 2 hermanos"], "I have two siblings"),
    8: ("La cuenta, por favor", ["La cuenta, por favor", "La cuenta por favor"], "The check, please"),
    10: (
        "¿Dónde está el museo?",
        ["¿Dónde está el museo?", "Donde esta el museo"],
        "Where is the museum?",
    ),
}


def _ensure_speaking_exercises(db: Session) -> None:
    """Idempotently attach speaking exercises across curriculum lessons without resetting progress."""
    lessons = list(
        db.scalars(select(Lesson).where(Lesson.global_order.in_(list(SPEAKING_BY_LESSON_GLOBAL)))).all()
    )
    added = False
    for lesson in lessons:
        has_speaking = db.scalar(
            select(Exercise.id).where(Exercise.lesson_id == lesson.id, Exercise.exercise_type == "speaking")
        )
        if has_speaking is not None:
            continue
        spec = SPEAKING_BY_LESSON_GLOBAL[lesson.global_order]
        prompt, accepted, hint = spec
        _SEED_EXERCISE_ADAPTER.validate_python(
            SeedSpeakingExercise(
                type="speaking",
                instruction="Speak this sentence",
                prompt=prompt,
                audio=prompt,
                hint=hint,
                accepted=accepted,
            )
        )
        max_order = (
            db.scalar(select(func.max(Exercise.order_index)).where(Exercise.lesson_id == lesson.id)) or 0
        )
        db.add(_sp(lesson.id, int(max_order) + 1, prompt, accepted, hint))
        added = True
    if added:
        db.commit()


def _ensure_listening_exercises(db: Session) -> None:
    """Seed original minimal pairs for the standalone Spanish listening round."""
    if db.scalar(select(Exercise.id).where(Exercise.is_listening_practice.is_(True)).limit(1)):
        return
    lesson = db.scalar(select(Lesson).where(Lesson.global_order == 1))
    if lesson is None:
        return

    pairs = [
        ("peso", "piso", "piso"),
        ("pala", "bala", "pala"),
        ("coro", "corro", "corro"),
        ("beso", "vaso", "beso"),
        ("mapa", "mata", "mata"),
        ("luna", "lana", "luna"),
    ]
    last_order = db.scalar(select(func.max(Exercise.order_index)).where(Exercise.lesson_id == lesson.id)) or 0
    for order, (first, second, spoken) in enumerate(pairs, start=last_order + 1):
        spec = SeedMultipleChoiceExercise(
            type="multiple_choice",
            instruction="Which Spanish word did you hear?",
            prompt="",
            audio=spoken,
            options=[
                SeedMultipleChoiceOption(text=word, is_correct=word == spoken) for word in (first, second)
            ],
        )
        exercise = _mc(
            lesson.id,
            order,
            spec.instruction,
            spec.prompt,
            [(option.text, option.is_correct, option.icon_hint) for option in spec.options],
            audio=spec.audio,
        )
        exercise.is_listening_practice = True
        db.add(exercise)
    db.commit()


# 12 lessons × 5 exercises = 60 original Spanish exercises covering all 5 types
CURRICULUM_SPEC: list[dict[str, Any]] = [
    # Unit 1: First Steps
    {
        "order": 1,
        "title": "Unit 1: First Steps",
        "subtitle": "Greet people & order simple meals",
        "theme_color": "#58CC02",
        "shadow_color": "#58A700",
        "skills": [
            {
                "order": 1,
                "title": "Greetings & Politeness",
                "icon": "sparkles",
                "tip": "Spanish greetings change by time of day: 'Buenos días' (morning), 'Buenas tardes' (afternoon), and 'Buenas noches' (evening/night).",
                "lessons": [
                    {
                        "order": 1,
                        "global": 1,
                        "title": "Hello & Goodbye",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Select the correct translation",
                                "Hello",
                                [
                                    ("Hola", True, "wave"),
                                    ("Adiós", False, "door"),
                                    ("Agua", False, "droplet"),
                                    ("Pan", False, "bread"),
                                ],
                                "Hola",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "Good morning, friend",
                                ["Buenos", "días", "amigo"],
                                ["noches", "pan"],
                                "Buenos días, amigo",
                            ),
                            (
                                "fitb",
                                "_____, ¿cómo estás?",
                                "Hello, how are you?",
                                [("Hola", True), ("Leche", False), ("Mesa", False), ("Adiós", False)],
                                "Hola, ¿cómo estás?",
                            ),
                            (
                                "mp",
                                [
                                    ("Hola", "Hello"),
                                    ("Adiós", "Goodbye"),
                                    ("Buenas noches", "Good night"),
                                    ("Hasta luego", "See you later"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in Spanish",
                                "Goodbye",
                                ["Adiós", "Adios"],
                                "Starts with A",
                                None,
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 2,
                        "title": "Polite Phrases",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "How do you say 'Thank you'?",
                                "Thank you",
                                [
                                    ("Gracias", True, "heart"),
                                    ("Perdón", False, "chat"),
                                    ("Hola", False, "wave"),
                                    ("Café", False, "coffee"),
                                ],
                                "Gracias",
                            ),
                            (
                                "wb",
                                "Write this in English",
                                "Muchas gracias",
                                ["Thank", "you", "very", "much"],
                                ["please", "sorry"],
                                "Muchas gracias",
                            ),
                            (
                                "fitb",
                                "Un té, _____ favor.",
                                "A tea, please.",
                                [("por", True), ("de", False), ("con", False), ("sin", False)],
                                "Un té, por favor.",
                            ),
                            (
                                "mp",
                                [
                                    ("Por favor", "Please"),
                                    ("Gracias", "Thank you"),
                                    ("De nada", "You're welcome"),
                                    ("Perdón", "Excuse me"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Buenos días",
                                ["Good morning"],
                                "Morning greeting",
                                "Buenos días",
                            ),
                        ],
                    },
                ],
            },
            {
                "order": 2,
                "title": "Café & Basics",
                "icon": "coffee",
                "tip": "Nouns have grammatical gender: 'el café' and 'el pan' are masculine, while 'la leche' and 'la cuenta' are feminine.",
                "lessons": [
                    {
                        "order": 1,
                        "global": 3,
                        "title": "Drinks & Bread",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Which one of these is 'water'?",
                                "water",
                                [
                                    ("el agua", True, "droplet"),
                                    ("el pan", False, "bread"),
                                    ("el café", False, "coffee"),
                                    ("la leche", False, "milk"),
                                ],
                                "el agua",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "Coffee with milk, please",
                                ["Café", "con", "leche", "por", "favor"],
                                ["té", "pan"],
                                "Café con leche, por favor",
                            ),
                            (
                                "fitb",
                                "Yo bebo _____ por la mañana.",
                                "I drink coffee in the morning.",
                                [("café", True), ("mesa", False), ("hola", False), ("libro", False)],
                                "Yo bebo café por la mañana.",
                            ),
                            (
                                "mp",
                                [
                                    ("el agua", "the water"),
                                    ("el pan", "the bread"),
                                    ("la leche", "the milk"),
                                    ("el té", "the tea"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Yo como pan",
                                ["I eat bread"],
                                "como = eat",
                                "Yo como pan",
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 4,
                        "title": "Ordering at a Café",
                        "type": "chest",
                        "exercises": [
                            (
                                "mc",
                                "How do you say 'the check / bill'?",
                                "the bill",
                                [
                                    ("la cuenta", True, "receipt"),
                                    ("la mesa", False, "table"),
                                    ("el vaso", False, "glass"),
                                    ("el menú", False, "book"),
                                ],
                                "la cuenta",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "I want a glass of water",
                                ["Quiero", "un", "vaso", "de", "agua"],
                                ["una", "pan"],
                                "Quiero un vaso de agua",
                            ),
                            (
                                "fitb",
                                "¿Me trae el _____, por favor?",
                                "Can you bring me the menu, please?",
                                [("menú", True), ("gato", False), ("tren", False), ("sol", False)],
                                "¿Me trae el menú, por favor?",
                            ),
                            (
                                "mp",
                                [
                                    ("quiero", "I want"),
                                    ("la mesa", "the table"),
                                    ("el vaso", "the glass"),
                                    ("la cuenta", "the bill"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in Spanish",
                                "A coffee, please",
                                ["Un café, por favor", "Un cafe, por favor", "Un café por favor"],
                                "Un café...",
                                None,
                            ),
                        ],
                    },
                ],
            },
        ],
    },
    # Unit 2: Everyday Life
    {
        "order": 2,
        "title": "Unit 2: Everyday Life",
        "subtitle": "Talk about family, numbers & routines",
        "theme_color": "#CE82FF",
        "shadow_color": "#A55EEA",
        "skills": [
            {
                "order": 1,
                "title": "Family & People",
                "icon": "users",
                "tip": "Use 'mi' for singular family members ('mi madre') and 'mis' for plural ('mis hermanos').",
                "lessons": [
                    {
                        "order": 1,
                        "global": 5,
                        "title": "Close Family",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Select the word for 'mother'",
                                "mother",
                                [
                                    ("la madre", True, "user"),
                                    ("el padre", False, "user"),
                                    ("el hermano", False, "user"),
                                    ("el hijo", False, "user"),
                                ],
                                "la madre",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "My brother is tall",
                                ["Mi", "hermano", "es", "alto"],
                                ["hermana", "bajo"],
                                "Mi hermano es alto",
                            ),
                            (
                                "fitb",
                                "Ella es mi _____ favorita.",
                                "She is my favorite sister.",
                                [("hermana", True), ("padre", False), ("abuelo", False), ("agua", False)],
                                "Ella es mi hermana favorita.",
                            ),
                            (
                                "mp",
                                [
                                    ("el padre", "the father"),
                                    ("la madre", "the mother"),
                                    ("el hermano", "the brother"),
                                    ("la hermana", "the sister"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Mi familia es grande",
                                ["My family is big", "My family is large"],
                                "grande = big",
                                "Mi familia es grande",
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 6,
                        "title": "Describing People",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "What does 'inteligente' mean?",
                                "inteligente",
                                [
                                    ("smart", True, "sparkles"),
                                    ("tired", False, "moon"),
                                    ("hungry", False, "utensils"),
                                    ("cold", False, "snowflake"),
                                ],
                                "inteligente",
                            ),
                            (
                                "wb",
                                "Write this in English",
                                "Mi abuelo es muy amable",
                                ["My", "grandfather", "is", "very", "kind"],
                                ["brother", "tall"],
                                "Mi abuelo es muy amable",
                            ),
                            (
                                "fitb",
                                "Los niños están muy _____ hoy.",
                                "The children are very happy today.",
                                [("felices", True), ("café", False), ("mesas", False), ("azul", False)],
                                "Los niños están muy felices hoy.",
                            ),
                            (
                                "mp",
                                [
                                    ("joven", "young"),
                                    ("amable", "kind"),
                                    ("alto", "tall"),
                                    ("feliz", "happy"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in Spanish",
                                "My friend is funny",
                                ["Mi amigo es gracioso", "Mi amiga es graciosa", "Mi amigo es divertido"],
                                "gracioso / divertido",
                                None,
                            ),
                        ],
                    },
                ],
            },
            {
                "order": 2,
                "title": "Numbers & Time",
                "icon": "clock",
                "tip": "To tell time, use 'Es la una' for 1:00 and 'Son las dos/tres...' for all other hours.",
                "lessons": [
                    {
                        "order": 1,
                        "global": 7,
                        "title": "Counting 1 to 10",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Which number is 'seven'?",
                                "seven",
                                [
                                    ("siete", True, "hash"),
                                    ("cinco", False, "hash"),
                                    ("nueve", False, "hash"),
                                    ("tres", False, "hash"),
                                ],
                                "siete",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "I have three books",
                                ["Tengo", "tres", "libros"],
                                ["dos", "casas"],
                                "Tengo tres libros",
                            ),
                            (
                                "fitb",
                                "Hay _____ días en una semana.",
                                "There are seven days in a week.",
                                [("siete", True), ("diez", False), ("uno", False), ("cuatro", False)],
                                "Hay siete días en una semana.",
                            ),
                            ("mp", [("uno", "one"), ("cuatro", "four"), ("ocho", "eight"), ("diez", "ten")]),
                            (
                                "ta",
                                "Write this in Spanish",
                                "Five coffees",
                                ["Cinco cafés", "Cinco cafes"],
                                "5 = cinco",
                                None,
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 8,
                        "title": "Days & Hours",
                        "type": "chest",
                        "exercises": [
                            (
                                "mc",
                                "How do you say 'today'?",
                                "today",
                                [
                                    ("hoy", True, "calendar"),
                                    ("ayer", False, "calendar"),
                                    ("mañana", False, "sun"),
                                    ("noche", False, "moon"),
                                ],
                                "hoy",
                            ),
                            (
                                "wb",
                                "Write this in English",
                                "Son las tres de la tarde",
                                ["It", "is", "three", "in", "the", "afternoon"],
                                ["morning", "two"],
                                "Son las tres de la tarde",
                            ),
                            (
                                "fitb",
                                "La clase empieza a las _____.",
                                "The class starts at nine.",
                                [("nueve", True), ("lunes", False), ("hola", False), ("mesa", False)],
                                "La clase empieza a las nueve.",
                            ),
                            (
                                "mp",
                                [
                                    ("lunes", "Monday"),
                                    ("viernes", "Friday"),
                                    ("hoy", "today"),
                                    ("mañana", "tomorrow"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Hasta mañana",
                                ["See you tomorrow", "Until tomorrow"],
                                "mañana = tomorrow",
                                "Hasta mañana",
                            ),
                        ],
                    },
                ],
            },
        ],
    },
    # Unit 3: Getting Around
    {
        "order": 3,
        "title": "Unit 3: Getting Around",
        "subtitle": "Navigate the city, weather & transit",
        "theme_color": "#00CD9C",
        "shadow_color": "#00A87E",
        "skills": [
            {
                "order": 1,
                "title": "City & Directions",
                "icon": "map",
                "tip": "Use '¿Dónde está...?' when asking where a specific place or object is located right now.",
                "lessons": [
                    {
                        "order": 1,
                        "global": 9,
                        "title": "Places in Town",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Which word means 'the library'?",
                                "the library",
                                [
                                    ("la biblioteca", True, "book"),
                                    ("la tienda", False, "store"),
                                    ("el parque", False, "tree"),
                                    ("el museo", False, "building"),
                                ],
                                "la biblioteca",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "Where is the museum?",
                                ["¿Dónde", "está", "el", "museo?"],
                                ["la", "parque"],
                                "¿Dónde está el museo?",
                            ),
                            (
                                "fitb",
                                "Caminamos por el _____ central.",
                                "We walk through the central park.",
                                [("parque", True), ("leche", False), ("vaso", False), ("nueve", False)],
                                "Caminamos por el parque central.",
                            ),
                            (
                                "mp",
                                [
                                    ("la calle", "the street"),
                                    ("el parque", "the park"),
                                    ("la tienda", "the store"),
                                    ("el banco", "the bank"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "El hospital está cerca",
                                ["The hospital is near", "The hospital is close"],
                                "cerca = near/close",
                                "El hospital está cerca",
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 10,
                        "title": "Left, Right & Straight",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "How do you say 'to the left'?",
                                "to the left",
                                [
                                    ("a la izquierda", True, "arrow-left"),
                                    ("a la derecha", False, "arrow-right"),
                                    ("todo recto", False, "arrow-up"),
                                    ("lejos", False, "map"),
                                ],
                                "a la izquierda",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "Turn right at the corner",
                                ["Gira", "a", "la", "derecha", "en", "la", "esquina"],
                                ["izquierda", "calle"],
                                "Gira a la derecha en la esquina",
                            ),
                            (
                                "fitb",
                                "Sigue _____ dos cuadras.",
                                "Go straight ahead for two blocks.",
                                [("recto", True), ("gracias", False), ("pan", False), ("lunes", False)],
                                "Sigue recto dos cuadras.",
                            ),
                            (
                                "mp",
                                [
                                    ("izquierda", "left"),
                                    ("derecha", "right"),
                                    ("cerca", "near"),
                                    ("lejos", "far"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Está a la derecha",
                                ["It is on the right", "It's on the right", "It is to the right"],
                                "derecha = right",
                                "Está a la derecha",
                            ),
                        ],
                    },
                ],
            },
            {
                "order": 2,
                "title": "Travel & Weather",
                "icon": "compass",
                "tip": "Weather expressions often use 'Hace' ('Hace sol', 'Hace frío') or 'Está lloviendo' (It is raining).",
                "lessons": [
                    {
                        "order": 1,
                        "global": 11,
                        "title": "At the Station",
                        "type": "standard",
                        "exercises": [
                            (
                                "mc",
                                "Which one means 'ticket'?",
                                "ticket",
                                [
                                    ("el boleto", True, "ticket"),
                                    ("la maleta", False, "bag"),
                                    ("el avión", False, "plane"),
                                    ("el mapa", False, "map"),
                                ],
                                "el boleto",
                            ),
                            (
                                "wb",
                                "Write this in Spanish",
                                "The train leaves at eight",
                                ["El", "tren", "sale", "a", "las", "ocho"],
                                ["autobús", "siete"],
                                "El tren sale a las ocho",
                            ),
                            (
                                "fitb",
                                "Necesito mi _____ para viajar.",
                                "I need my passport to travel.",
                                [("pasaporte", True), ("leche", False), ("hermano", False), ("mesa", False)],
                                "Necesito mi pasaporte para viajar.",
                            ),
                            (
                                "mp",
                                [
                                    ("el tren", "the train"),
                                    ("el autobús", "the bus"),
                                    ("la maleta", "the suitcase"),
                                    ("el boleto", "the ticket"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in English",
                                "Mi maleta es azul",
                                ["My suitcase is blue"],
                                "azul = blue",
                                "Mi maleta es azul",
                            ),
                        ],
                    },
                    {
                        "order": 2,
                        "global": 12,
                        "title": "Sun & Rain",
                        "type": "legendary",
                        "exercises": [
                            (
                                "mc",
                                "What does 'Hace sol' mean?",
                                "Hace sol",
                                [
                                    ("It is sunny", True, "sun"),
                                    ("It is snowing", False, "snowflake"),
                                    ("It is windy", False, "wind"),
                                    ("It is late", False, "clock"),
                                ],
                                "Hace sol",
                            ),
                            (
                                "wb",
                                "Write this in English",
                                "Hoy hace mucho frío",
                                ["Today", "it", "is", "very", "cold"],
                                ["hot", "sunny"],
                                "Hoy hace mucho frío",
                            ),
                            (
                                "fitb",
                                "Lleva un paraguas porque _____.",
                                "Bring an umbrella because it is raining.",
                                [("llueve", True), ("sol", False), ("calor", False), ("pan", False)],
                                "Lleva un paraguas porque llueve.",
                            ),
                            (
                                "mp",
                                [
                                    ("el sol", "the sun"),
                                    ("la lluvia", "the rain"),
                                    ("el viento", "the wind"),
                                    ("la nieve", "the snow"),
                                ],
                            ),
                            (
                                "ta",
                                "Write this in Spanish",
                                "It is hot today",
                                ["Hace calor hoy", "Hoy hace calor"],
                                "calor = heat/hot",
                                None,
                            ),
                        ],
                    },
                ],
            },
        ],
    },
]

ACHIEVEMENTS_SPEC = [
    ("xp_100", "Scholar", "Earn 100 total XP", "xp", 100, "#1CB0F6"),
    ("streak_7", "Wildfire", "Reach a 7-day learning streak", "streak", 7, "#FF9600"),
    ("unit_1_master", "Unit 1 Champion", "Complete all 4 lessons in Unit 1", "mastery", 4, "#FFC700"),
    ("perfect_lesson", "Perfectionist", "Finish a lesson with zero mistakes", "accuracy", 1, "#FF4B4B"),
]

LEADERBOARD_RIVALS = [
    ("elena_v", "Elena Vance", "#CE82FF", 310, 920, 19),
    ("mateo_c", "Mateo Chen", "#58CC02", 265, 810, 14),
    ("priya_n", "Priya Nair", "#FF9600", 210, 640, 9),
    ("liam_o", "Liam O'Connor", "#1CB0F6", 175, 490, 7),
    ("sofia_k", "Sofia Kim", "#FF4B4B", 130, 390, 6),
    ("noah_p", "Noah Patel", "#FFC700", 105, 290, 4),
    ("maya_b", "Maya Brooks", "#00CD9C", 70, 210, 2),
    ("lucas_s", "Lucas Silva", "#58A700", 35, 110, 1),
    ("hana_s", "Hana Sato", "#AFAFAF", 15, 65, 0),
]


def _add_exercises(db: Session, lesson_id: int, exercises: list[tuple[Any, ...]]) -> None:
    for ex_idx, ex_tuple in enumerate(exercises, start=1):
        kind = ex_tuple[0]
        if kind == "mc":
            _, instr, prompt, opts, audio = ex_tuple
            _SEED_EXERCISE_ADAPTER.validate_python(
                SeedMultipleChoiceExercise(
                    type="multiple_choice",
                    instruction=instr,
                    prompt=prompt,
                    audio=audio,
                    options=[
                        SeedMultipleChoiceOption(text=t, is_correct=ok, icon_hint=icon)
                        for t, ok, icon in opts
                    ],
                )
            )
            ex = _mc(lesson_id, ex_idx, instr, prompt, opts, audio)
        elif kind == "wb":
            _, instr, prompt, ans, dist, audio = ex_tuple
            _SEED_EXERCISE_ADAPTER.validate_python(
                SeedWordBankExercise(
                    type="word_bank",
                    instruction=instr,
                    prompt=prompt,
                    audio=audio,
                    tokens=ans + dist,
                    accepted=[ans],
                )
            )
            ex = _wb(lesson_id, ex_idx, instr, prompt, ans, dist, audio)
        elif kind == "fitb":
            _, prompt, hint, opts, audio = ex_tuple
            _SEED_EXERCISE_ADAPTER.validate_python(
                SeedMultipleChoiceExercise(
                    type="fill_in_blank",
                    instruction="Complete the sentence",
                    prompt=prompt,
                    audio=audio,
                    hint=hint,
                    options=[SeedMultipleChoiceOption(text=t, is_correct=ok) for t, ok in opts],
                )
            )
            ex = _fitb(lesson_id, ex_idx, prompt, hint, opts, audio)
        elif kind == "mp":
            _, pairs = ex_tuple
            _SEED_EXERCISE_ADAPTER.validate_python(
                SeedMatchPairsExercise(
                    type="match_pairs",
                    instruction="Select the matching pairs",
                    prompt="Tap each Spanish word and its English meaning.",
                    pairs=pairs,
                )
            )
            ex = _mp(lesson_id, ex_idx, pairs)
        else:
            _, instr, prompt, accepted, hint, audio = ex_tuple
            _SEED_EXERCISE_ADAPTER.validate_python(
                SeedTypeAnswerExercise(
                    type="type_answer",
                    instruction=instr,
                    prompt=prompt,
                    audio=audio,
                    hint=hint,
                    accepted=accepted,
                )
            )
            ex = _ta(lesson_id, ex_idx, instr, prompt, accepted, hint, audio)
        db.add(ex)


def _ensure_chapters(db: Session, course_id: int) -> None:
    existing = set(db.scalars(select(Unit.order_index).where(Unit.course_id == course_id)))
    for order, chapter in enumerate(CHAPTER_CONTENT, start=4):
        if order in existing:
            continue
        title, sentence, translation, cloze, correct, wrong_a, wrong_b, vocabulary = chapter
        first, second, _ = vocabulary
        unit = Unit(
            course_id=course_id,
            order_index=order,
            title=title,
            subtitle=title,
            theme_color="#58CC02",
            shadow_color="#58A700",
        )
        skill = Skill(
            unit=unit,
            order_index=1,
            title=title,
            icon_name="sparkles",
            guidebook_tip=f"{sentence} — {translation}",
        )
        lesson = Lesson(
            skill=skill,
            order_index=1,
            global_order=order + 9,
            title=title,
            lesson_type="standard",
            xp_reward=15,
        )
        db.add(unit)
        db.flush()
        rotation = order % 3
        cloze_words = (wrong_a, correct, wrong_b)
        choices = [(word, word == correct) for word in cloze_words[rotation:] + cloze_words[:rotation]]
        vocabulary_options = [(word, word == first[0], None) for word, _ in vocabulary]
        _add_exercises(
            db,
            lesson.id,
            [
                (
                    "mc",
                    "Select the Spanish word",
                    first[1],
                    vocabulary_options[rotation:] + vocabulary_options[:rotation],
                    None,
                ),
                (
                    "wb",
                    "Translate into Spanish",
                    translation,
                    sentence.strip("¿¡.?!").split(),
                    [wrong_a, wrong_b],
                    sentence,
                ),
                ("fitb", cloze, None, choices, None),
                ("mp", list(vocabulary)),
                ("ta", "Type the Spanish word", second[1], [second[0]], None, None),
            ],
        )
        if order == 4:
            # Existing learners who finished the original course can continue immediately.
            previous_id = db.scalar(select(Lesson.id).where(Lesson.global_order == 12))
            learners = db.scalars(
                select(UserLessonProgress.user_id).where(
                    UserLessonProgress.lesson_id == previous_id,
                    UserLessonProgress.status == "completed",
                )
            )
            for user_id in learners:
                db.execute(
                    sqlite_insert(UserLessonProgress)
                    .values(user_id=user_id, lesson_id=lesson.id, status="available")
                    .on_conflict_do_nothing(index_elements=["user_id", "lesson_id"])
                )


def _seed_course_content(db: Session, course_id: int) -> list[Lesson]:
    all_lessons: list[Lesson] = []
    for unit_spec in CURRICULUM_SPEC:
        unit = Unit(
            course_id=course_id,
            order_index=unit_spec["order"],
            title=unit_spec["title"],
            subtitle=unit_spec["subtitle"],
            theme_color=unit_spec["theme_color"],
            shadow_color=unit_spec["shadow_color"],
        )
        db.add(unit)
        db.flush()

        for skill_spec in unit_spec["skills"]:
            skill = Skill(
                unit_id=unit.id,
                order_index=skill_spec["order"],
                title=skill_spec["title"],
                icon_name=skill_spec["icon"],
                guidebook_tip=skill_spec["tip"],
            )
            db.add(skill)
            db.flush()

            for lesson_spec in skill_spec["lessons"]:
                lesson = Lesson(
                    skill_id=skill.id,
                    order_index=lesson_spec["order"],
                    global_order=lesson_spec["global"],
                    title=lesson_spec["title"],
                    lesson_type=lesson_spec["type"],
                    xp_reward=15 if lesson_spec["type"] != "legendary" else 25,
                )
                db.add(lesson)
                db.flush()
                all_lessons.append(lesson)

                _add_exercises(db, lesson.id, lesson_spec["exercises"])

    db.flush()
    return all_lessons


def _seed_leaderboard_rivals(db: Session, course_id: int, today: date) -> None:
    # Seed leaderboard rivals + weekly daily_activity entries so weekly aggregation matches
    for uname, dname, color, wxp, txp, streak in LEADERBOARD_RIVALS:
        rival = User(
            username=uname,
            display_name=dname,
            avatar_color=color,
            is_default_learner=False,
            active_course_id=course_id,
            total_xp=txp,
            weekly_xp=wxp,
            daily_xp_goal=30,
            current_streak=streak,
            longest_streak=streak + 2,
            last_activity_date=today,
            hearts=5,
            gems=120,
            league_name="Silver League",
        )
        db.add(rival)
        db.flush()
        db.add(
            DailyActivity(
                user_id=rival.id,
                activity_date=today,
                xp_earned=wxp,
                lessons_completed=1,
                best_accuracy=90,
                goal_met=wxp >= 30,
            )
        )


def _seed_achievements(db: Session, user_id: int, now: datetime, chapter_one_lesson_count: int) -> None:
    # Seed achievements + Alex's initial progress
    for code, title, desc, cat, target, color in ACHIEVEMENTS_SPEC:
        ach = Achievement(
            code=code,
            title=title,
            description=desc,
            category=cat,
            target_value=target,
            badge_color=color,
        )
        db.add(ach)
        db.flush()

        prog_val = 0
        unlocked_at = None
        if code == "xp_100":
            prog_val, unlocked_at = 100, now - timedelta(days=3)
        elif code == "streak_7":
            prog_val, unlocked_at = 7, now - timedelta(days=10)
        elif code == "unit_1_master":
            prog_val = chapter_one_lesson_count
            unlocked_at = now - timedelta(days=1)

        db.add(
            UserAchievement(
                user_id=user_id,
                achievement_id=ach.id,
                progress_value=prog_val,
                unlocked_at=unlocked_at,
            )
        )


def seed_database(db: Session) -> bool:
    """Idempotently seed Spanish curriculum, default learner, rivals, and achievements."""
    existing_course = db.scalar(select(Course).where(Course.code == "es-en"))
    if existing_course is not None:
        _ensure_chapters(db, existing_course.id)
        db.commit()
        _ensure_speaking_exercises(db)
        _ensure_listening_exercises(db)
        return False

    course = Course(
        code="es-en",
        title="Spanish",
        source_language="English",
        target_language="Spanish",
        flag_code="es",
    )
    db.add(course)
    db.flush()

    all_lessons = _seed_course_content(db, course.id)

    clock = SystemClock()
    now = clock.now_utc()
    # Default learner: Alex Rivera (4/5 hearts, 3-day streak ending yesterday, 45/50 XP today)
    alex = User(
        username="alex_learns",
        display_name="Alex Rivera",
        avatar_color="#1CB0F6",
        is_default_learner=True,
        active_course_id=course.id,
        total_xp=340,
        weekly_xp=145,
        daily_xp_goal=50,
        current_streak=3,
        longest_streak=12,
        hearts=4,
        max_hearts=5,
        last_heart_lost_at=now - timedelta(minutes=10),
        gems=250,
        league_name="Silver League",
        timezone="UTC",
        sound_enabled=True,
    )
    today = utc_to_local_date(now, alex.timezone)
    alex.last_activity_date = today - timedelta(days=1)
    db.add(alex)
    db.add(SystemClockState(id=1, offset_days=0))
    db.flush()

    chapter_one_lesson_count = sum(len(skill["lessons"]) for skill in CURRICULUM_SPEC[0]["skills"])
    # Start the sample learner at the first lesson of Chapter 2.
    for lesson in all_lessons:
        if lesson.global_order <= chapter_one_lesson_count:
            status = "completed"
            acc = 92 if lesson.global_order == 1 else 88
            crown = 1
            comp_at = now - timedelta(days=chapter_one_lesson_count + 1 - lesson.global_order)
        elif lesson.global_order == chapter_one_lesson_count + 1:
            status = "available"
            acc = 0
            crown = 0
            comp_at = None
        else:
            status = "locked"
            acc = 0
            crown = 0
            comp_at = None

        db.add(
            UserLessonProgress(
                user_id=alex.id,
                lesson_id=lesson.id,
                status=status,
                attempts_count=1 if status == "completed" else 0,
                best_accuracy=acc,
                crown_level=crown,
                completed_at=comp_at,
            )
        )

    # Seed 5-day historical activity (totaling 100 XP) + today's 45 XP = 145 weekly XP
    history_xp = [20, 20, 20, 20, 20]
    for idx, xp in enumerate(history_xp, start=1):
        db.add(
            DailyActivity(
                user_id=alex.id,
                activity_date=today - timedelta(days=6 - idx),
                xp_earned=xp,
                lessons_completed=1,
                best_accuracy=90,
                goal_met=False,
            )
        )
    db.add(
        DailyActivity(
            user_id=alex.id,
            activity_date=today,
            xp_earned=45,
            lessons_completed=0,
            best_accuracy=0,
            goal_met=False,
        )
    )

    _seed_leaderboard_rivals(db, course.id, today)

    _seed_achievements(db, alex.id, now, chapter_one_lesson_count)

    _ensure_chapters(db, course.id)
    db.commit()
    _ensure_speaking_exercises(db)
    _ensure_listening_exercises(db)
    return True


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    with SessionLocal() as session:
        seeded = seed_database(session)
        logger.info("Database seeded" if seeded else "Database already populated; skipped seeding.")
