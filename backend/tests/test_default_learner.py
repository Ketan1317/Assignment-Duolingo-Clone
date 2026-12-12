from datetime import timedelta

from app.core.clock import SystemClock
from app.core.config import settings
from app.repositories.user_repo import UserRepository


def test_summary_previews_heart_regeneration(client, db_session):
    sample = UserRepository(db_session).get_default_learner()
    assert sample is not None
    sample.last_heart_lost_at = SystemClock().now_utc() - timedelta(hours=1)
    db_session.commit()

    assert client.get("/api/me").json()["hearts"] == 5
    db_session.refresh(sample)
    assert sample.hearts == 4


def test_learner_can_play_and_save_without_credentials(client, db_session, monkeypatch):
    monkeypatch.setattr(settings, "environment", "production")
    sample = UserRepository(db_session).get_default_learner()
    assert sample is not None

    summary = client.get("/api/me", headers={"X-User-Id": str(sample.id + 1)})
    assert summary.json()["id"] == sample.id
    response = client.patch("/api/me/settings", json={"daily_xp_goal": 10})
    assert response.json()["daily_xp_goal"] == 10
    assert client.get("/api/me").json()["daily_xp_goal"] == 10

    attempt = client.post("/api/lessons/1/attempts")
    assert attempt.status_code == 200
    assert client.get(f"/api/attempts/{attempt.json()['session_id']}").status_code == 200
    assert client.post("/api/dev/clock", json={"offset_days": 1}).status_code == 403


def test_action_rate_limit_ignores_forwarded_claims(client):
    for index in range(121):
        response = client.patch(
            "/api/me/settings", json={}, headers={"X-Forwarded-For": f"192.0.2.{index + 1}"}
        )
        assert response.status_code == (200 if index < 120 else 429)
    assert response.json()["error"]["code"] == "RATE_LIMITED"
    assert response.headers["Retry-After"] == "60"
