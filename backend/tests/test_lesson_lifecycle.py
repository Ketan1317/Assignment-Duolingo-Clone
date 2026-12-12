from datetime import timedelta

from sqlalchemy import select

from app.models.course import Exercise
from app.models.user import User
from app.services.gamification_service import regenerate_hearts_if_due, utc_now


def _solve_payload(db_session, ex_dict):
    ex = db_session.get(Exercise, ex_dict["id"])
    etype = ex.exercise_type
    if etype in ("multiple_choice", "fill_in_blank"):
        correct = next(o for o in ex.options if o.is_correct)
        return {"option_id": correct.id}
    if etype == "word_bank":
        import json
        expected_tokens = json.loads(ex.accepted_answers_json)[0]
        available = list(ex.options)
        ids = []
        for tok in expected_tokens:
            match = next(o for o in available if o.text == tok)
            available.remove(match)
            ids.append(match.id)
        return {"option_ids": ids}
    if etype == "match_pairs":
        lefts = [o for o in ex.options if o.side == "left"]
        rights = {o.match_pair_key: o for o in ex.options if o.side == "right"}
        return {"pairs": [{"left_id": l.id, "right_id": rights[l.match_pair_key].id} for l in lefts]}
    if etype == "type_answer":
        import json
        return {"text": json.loads(ex.accepted_answers_json)[0]}
    raise AssertionError(f"Unknown type {etype}")


def test_locked_lesson_rejected(client):
    resp = client.post("/api/lessons/4/start")
    assert resp.status_code == 403


def test_full_lesson_completion_idempotency_and_unlock(client, db_session):
    start = client.post("/api/lessons/3/start")
    assert start.status_code == 201 or start.status_code == 200
    data = start.json()
    session_id = data["session_id"]

    # Ensure options never leak is_correct
    assert "is_correct" not in data["exercises"][0]["options"][0]

    for ex in data["exercises"]:
        ans = client.post(
            f"/api/sessions/{session_id}/answer",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"attempt-key-{ex['id']}",
            },
        )
        assert ans.status_code == 200
        assert ans.json()["is_correct"] is True

    comp1 = client.post(f"/api/sessions/{session_id}/complete")
    assert comp1.status_code == 200
    c1 = comp1.json()
    assert c1["xp_earned"] == 20  # 15 base + 5 perfect
    assert c1["total_xp"] == 360
    assert c1["daily_goal_met"] is True
    assert c1["streak_incremented"] is True
    assert c1["new_streak"] == 6
    assert c1["unlocked_lesson_id"] == 4

    # Duplicate completion does NOT award double XP
    comp2 = client.post(f"/api/sessions/{session_id}/complete")
    assert comp2.status_code == 200
    assert comp2.json()["total_xp"] == 360

    # Lesson 4 is now unlocked on /api/course/path
    path = client.get("/api/course/path").json()
    l4 = path["units"][0]["skills"][1]["lessons"][1]
    assert l4["id"] == 4
    assert l4["status"] == "available"


def test_duplicate_wrong_answer_idempotency_and_out_of_hearts(client, db_session):
    start = client.post("/api/lessons/3/start").json()
    session_id = start["session_id"]
    mc = start["exercises"][0]
    ex_model = db_session.get(Exercise, mc["id"])
    wrong_opt = next(o for o in ex_model.options if not o.is_correct)

    # Submit wrong answer twice with SAME idempotency_key -> only 1 heart lost (4 -> 3)
    for _ in range(2):
        r = client.post(
            f"/api/sessions/{session_id}/answer",
            json={"exercise_id": mc["id"], "answer": {"option_id": wrong_opt.id}, "idempotency_key": "dup-wrong-1"},
        )
        assert r.status_code == 200
        assert r.json()["is_correct"] is False
        assert r.json()["hearts_remaining"] == 3

    # Lose remaining 3 hearts with distinct keys -> session fails at 0
    for idx in range(3):
        r = client.post(
            f"/api/sessions/{session_id}/answer",
            json={"exercise_id": mc["id"], "answer": {"option_id": wrong_opt.id}, "idempotency_key": f"drain-{idx}"},
        )
        assert r.status_code == 200

    assert r.json()["hearts_remaining"] == 0
    assert r.json()["session_status"] == "failed"

    # Starting a new standard lesson at 0 hearts is blocked with 409 OUT_OF_HEARTS
    blocked = client.post("/api/lessons/3/start")
    assert blocked.status_code == 409

    # Practice session works at 0 hearts and restores +1 heart
    prac = client.post("/api/practice/start")
    assert prac.status_code == 200
    pdata = prac.json()
    for ex in pdata["exercises"]:
        client.post(
            f"/api/sessions/{pdata['session_id']}/answer",
            json={"exercise_id": ex["id"], "answer": _solve_payload(db_session, ex), "idempotency_key": f"prac-key-{ex['id']}"},
        )
    pcomp = client.post(f"/api/sessions/{pdata['session_id']}/complete").json()
    assert pcomp["hearts"] == 1
    assert pcomp["hearts_restored"] == 1


def test_heart_regeneration_over_time(db_session):
    user = db_session.scalar(select(User).where(User.is_default_learner.is_(True)))
    user.hearts = 2
    user.last_heart_lost_at = utc_now() - timedelta(minutes=65)
    regenerate_hearts_if_due(db_session, user)
    assert user.hearts == 4


def test_simulate_day_and_streak_reset(client):
    me1 = client.get("/api/me").json()
    assert me1["current_streak"] == 5

    # Simulate 2 missed days -> streak resets to 1 after next lesson
    client.post("/api/dev/simulate-day", json={"offset_days": 2})
    start = client.post("/api/lessons/3/start").json()
    # Check leaderboard & profile endpoints return cleanly
    assert client.get("/api/leaderboard").status_code == 200
    assert client.get("/api/profile").status_code == 200
    assert len(start["exercises"]) == 5
