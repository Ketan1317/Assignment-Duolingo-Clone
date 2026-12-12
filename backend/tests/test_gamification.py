from sqlalchemy import select

from app.models.course import Exercise
from app.services.validator_service import evaluate_answer


def test_health_and_settings(client):
    h = client.get("/health")
    assert h.status_code == 200
    assert h.json()["course_count"] == 1

    upd = client.patch("/api/me/settings", json={"daily_xp_goal": 30, "sound_enabled": False})
    assert upd.status_code == 200
    assert upd.json()["daily_xp_goal"] == 30
    assert upd.json()["sound_enabled"] is False


def test_gem_refill_hearts(client):
    me = client.get("/api/me").json()
    assert me["hearts"] == 4
    assert me["gems"] == 250

    refill = client.post("/api/hearts/refill", json={"method": "gems"})
    assert refill.status_code == 200
    assert refill.json()["hearts"] == 5
    assert refill.json()["gems"] == 200


def test_match_pairs_and_fill_in_blank_validators(db_session):
    fitb = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "fill_in_blank").limit(1))
    correct_fitb = next(o for o in fitb.options if o.is_correct)
    assert evaluate_answer(fitb, {"option_id": correct_fitb.id}).is_correct is True

    mp = db_session.scalar(select(Exercise).where(Exercise.exercise_type == "match_pairs").limit(1))
    lefts = [o for o in mp.options if o.side == "left"]
    rights = {o.match_pair_key: o for o in mp.options if o.side == "right"}
    res = evaluate_answer(mp, {"pairs": [{"left_id": l.id, "right_id": rights[l.match_pair_key].id} for l in lefts]})
    assert res.is_correct is True


def test_timed_practice_mode_and_validation_envelope(client, db_session):
    from tests.test_lesson_lifecycle import _solve_payload

    bad = client.post("/api/lessons/3/start", json={})
    assert bad.status_code == 200
    bad_ans = client.post(
        f"/api/sessions/{bad.json()['session_id']}/answer",
        json={"exercise_id": 1, "answer": {}, "idempotency_key": "x"},
    )
    assert bad_ans.status_code == 422
    assert "detail" in bad_ans.json()

    prac = client.post("/api/practice/start?timed=true")
    assert prac.status_code == 200
    pdata = prac.json()
    assert pdata["time_limit_seconds"] == 60
    for ex in pdata["exercises"]:
        client.post(
            f"/api/sessions/{pdata['session_id']}/answer",
            json={
                "exercise_id": ex["id"],
                "answer": _solve_payload(db_session, ex),
                "idempotency_key": f"timed-key-{ex['id']}",
            },
        )
    comp = client.post(f"/api/sessions/{pdata['session_id']}/complete?timed=true").json()
    assert comp["xp_earned"] == 25  # 20 timed blitz + 5 perfect bonus


def test_cors_allows_any_localhost_dev_port(client):
    resp = client.options(
        "/api/me",
        headers={
            "Origin": "http://localhost:3001",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert resp.status_code == 200
    assert resp.headers.get("access-control-allow-origin") == "http://localhost:3001"
