"""End-to-end smoke test using the in-memory SQLite testing config.

Run: FLASK_ENV=testing ./venv/bin/python smoke_test.py
Not part of the deliverable test suite; used to verify wiring locally.
"""
import json

from app import create_app
from app.extensions import db
from config import TestingConfig
from app.models import Badge, Reward
from app.utils.constants import DEFAULT_BADGES, DEFAULT_REWARDS


def jprint(label, resp):
    print(f"\n=== {label} -> {resp.status_code} ===")
    print(json.dumps(resp.get_json(), indent=2)[:600])


app = create_app(TestingConfig)

with app.app_context():
    db.create_all()
    for b in DEFAULT_BADGES:
        db.session.add(Badge(**b))
    for r in DEFAULT_REWARDS:
        db.session.add(Reward(**r))
    db.session.commit()

c = app.test_client()

# health
jprint("health", c.get("/health"))

# register parent
r = c.post("/api/auth/register", json={
    "full_name": "Sarah Johnson", "username": "sarahj",
    "email": "parent@choreplay.com", "phone_number": "+1 555-0101",
    "password": "password123", "role": "parent",
})
jprint("register parent", r)
parent_token = r.get_json()["data"]["access_token"]
parent_id = r.get_json()["data"]["user"]["id"]

# register student with parent_id
r = c.post("/api/auth/register", json={
    "full_name": "Alex Johnson", "username": "alexj",
    "email": "student@choreplay.com", "password": "password123",
    "role": "student", "parent_id": parent_id, "age": 12, "school": "Greenwood",
})
jprint("register student", r)
student_token = r.get_json()["data"]["access_token"]
student_id = r.get_json()["data"]["user"]["id"]

PH = {"Authorization": f"Bearer {parent_token}"}
SH = {"Authorization": f"Bearer {student_token}"}

# login
jprint("login", c.post("/api/auth/login", json={"email": "parent@choreplay.com", "password": "password123"}))

# parent creates chore
r = c.post("/api/chores", headers=PH, json={
    "title": "Clean Your Room", "description": "Tidy up", "difficulty": "Easy",
    "points": 60, "assigned_to": student_id,
})
jprint("create chore", r)
chore_id = r.get_json()["data"]["chore"]["id"]

# student lists chores
jprint("student list chores", c.get("/api/chores", headers=SH))

# student starts task
jprint("start task", c.patch(f"/api/chores/{chore_id}/status", headers=SH, json={"status": "In Progress"}))

# student uploads proof (no image, comment only) -> Completed
jprint("upload proof", c.post("/api/tasks/upload-proof", headers=SH,
                              data={"chore_id": str(chore_id), "comment": "All done!"},
                              content_type="multipart/form-data"))

# parent verifies -> awards points/level/badges
jprint("verify chore", c.patch(f"/api/chores/{chore_id}/status", headers=PH, json={"status": "Verified"}))

# check student profile points
jprint("student me", c.get("/api/auth/me", headers=SH))

# leaderboard
jprint("leaderboard", c.get("/api/leaderboard?period=all-time", headers=PH))

# rewards
jprint("list rewards", c.get("/api/rewards", headers=SH))
jprint("redeem reward", c.post("/api/rewards/redeem", headers=SH, json={"reward_id": 1}))

# notifications
jprint("notifications", c.get("/api/notifications", headers=SH))
jprint("unread count", c.get("/api/notifications/unread-count", headers=SH))

# analytics
jprint("analytics", c.get("/api/analytics/dashboard", headers=PH))

# RBAC: student tries admin endpoint -> 403
jprint("rbac student->admin", c.get("/api/admin/system-stats", headers=SH))

# change password
jprint("change password", c.put("/api/auth/change-password", headers=SH,
                                 json={"current_password": "password123", "new_password": "newpass123"}))

# logout
jprint("logout", c.post("/api/auth/logout", headers=SH))

print("\nSMOKE TEST COMPLETE")
