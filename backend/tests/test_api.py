"""API tests for CHOREPLAY backend."""
import json
import pytest

from app import create_app
from app.extensions import db
from config import TestingConfig
from app.models import Badge, Reward
from app.utils.constants import DEFAULT_BADGES, DEFAULT_REWARDS


@pytest.fixture
def app():
    app = create_app(TestingConfig)
    with app.app_context():
        db.create_all()
        for b in DEFAULT_BADGES:
            db.session.add(Badge(**b))
        for r in DEFAULT_REWARDS:
            db.session.add(Reward(**r))
        db.session.commit()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


def _register_parent(client):
    r = client.post("/api/auth/register", json={
        "full_name": "Sarah Johnson", "username": "sarahj",
        "email": "parent@choreplay.com", "password": "password123", "role": "parent",
    })
    data = r.get_json()["data"]
    return data["access_token"], data["user"]["id"]


def _register_student(client, parent_id=None, email="student@choreplay.com", username="alexj"):
    payload = {
        "full_name": "Alex Johnson", "username": username,
        "email": email, "password": "password123", "role": "student",
    }
    if parent_id:
        payload["parent_id"] = parent_id
    r = client.post("/api/auth/register", json=payload)
    return r.get_json()["data"]


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200


def test_register_and_login(client):
    token, _ = _register_parent(client)
    r = client.post("/api/auth/login", json={"email": "parent@choreplay.com", "password": "password123"})
    assert r.status_code == 200
    assert r.get_json()["success"] is True


def test_parent_creates_child(client):
    token, parent_id = _register_parent(client)
    headers = {"Authorization": f"Bearer {token}"}
    r = client.post("/api/users/children", headers=headers, json={
        "full_name": "Emma Johnson", "username": "emmaj",
        "email": "emma@choreplay.com", "password": "password123", "age": 10,
    })
    assert r.status_code == 201
    child = r.get_json()["data"]["child"]
    assert child["profile"]["parent_id"] == parent_id


def test_user_settings_persist(client):
    token, _ = _register_parent(client)
    headers = {"Authorization": f"Bearer {token}"}
    r = client.put("/api/users/settings", headers=headers, json={"weekly_summary": True})
    assert r.status_code == 200
    assert r.get_json()["data"]["settings"]["weekly_summary"] is True
    r = client.get("/api/users/settings", headers=headers)
    assert r.get_json()["data"]["settings"]["weekly_summary"] is True


def test_reward_crud(client):
    token, _ = _register_parent(client)
    headers = {"Authorization": f"Bearer {token}"}
    r = client.post("/api/rewards", headers=headers, json={
        "title": "Test Reward", "points_required": 75, "icon": "🎮",
    })
    assert r.status_code == 201
    reward_id = r.get_json()["data"]["reward"]["id"]
    r = client.put(f"/api/rewards/{reward_id}", headers=headers, json={"title": "Updated Reward"})
    assert r.status_code == 200
    r = client.delete(f"/api/rewards/{reward_id}", headers=headers)
    assert r.status_code == 200


def test_student_preferences(client):
    _, parent_id = _register_parent(client)
    student = _register_student(client, parent_id=parent_id)
    headers = {"Authorization": f"Bearer {student['access_token']}"}
    r = client.put("/api/auto-assignment/preferences", headers=headers, json={
        "favorite_categories": ["Kitchen"], "max_daily_tasks": 2, "skill_level": "Intermediate",
    })
    assert r.status_code == 200
    assert "Kitchen" in r.get_json()["data"]["preferences"]["favorite_categories"]
