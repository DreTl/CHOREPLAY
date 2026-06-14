# CHOREPLAY — Backend API

Scalable Flask REST API for **CHOREPLAY**, a gamified household chore management
platform that encourages students to participate in domestic responsibilities
during school holidays.

## Tech Stack

- Python 3.13, Flask + Flask-RESTX (Swagger docs)
- Flask-SQLAlchemy + Flask-Migrate (PostgreSQL)
- Flask-JWT-Extended (access/refresh tokens, blocklist)
- Flask-Bcrypt (password hashing), Flask-CORS
- Gunicorn (production), python-dotenv

## Architecture

```
backend/
├── app/
│   ├── models/         # SQLAlchemy models + relationships
│   ├── routes/         # Flask-RESTX namespaces (HTTP layer)
│   ├── controllers/    # Thin request handlers -> services
│   ├── services/       # Business logic + DB access
│   ├── schemas/        # RESTX Swagger models
│   ├── middleware/     # Error handlers + JWT callbacks
│   ├── utils/          # constants, responses, validators, RBAC decorators
│   ├── commands.py     # CLI: seed, create-admin
│   ├── extensions.py   # Extension singletons
│   └── __init__.py     # Application factory
├── migrations/         # Alembic migrations (generated)
├── config.py
├── run.py
├── requirements.txt
└── .env
```

## Environments & Databases

`FLASK_ENV` selects the active config. Env vars load from `.env` first, then
`.env.<FLASK_ENV>` overrides on top.

| Environment | Database | Env file |
|-------------|----------|----------|
| Development | SQLite (`backend/choreplay.db`) | `.env.development` |
| Testing | SQLite (in-memory) | `.env.testing` |
| Production (Render) | PostgreSQL via `DATABASE_URL` | `.env.production` |

SQLite keeps local development simple — no PostgreSQL service required. A plain
`postgresql://` URL is automatically upgraded to the psycopg 3 driver
(`postgresql+psycopg://`). Relative SQLite paths resolve to the `backend/` dir.

## Setup (Development — SQLite)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# .env already defaults to SQLite (DATABASE_URL=sqlite:///choreplay.db).
# Run migrations — SQLite creates backend/choreplay.db automatically.
flask --app run db init       # first time only
flask --app run db migrate -m "initial schema"
flask --app run db upgrade

# Seed default badges & rewards, create an admin
flask --app run seed
flask --app run create-admin

# Run (development)
python run.py
# Swagger UI: http://localhost:5000/api/docs
```

## Production (PostgreSQL)

```bash
export FLASK_ENV=production          # or set in .env.production / host env
export DATABASE_URL=postgresql://postgres:password@localhost/choreplay_db

flask --app run db upgrade
flask --app run seed
gunicorn "run:app" --bind 0.0.0.0:$PORT --workers 4
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Flask secret key |
| `JWT_SECRET_KEY` | JWT signing key |
| `DATABASE_URL` | `postgresql://user:pass@host/choreplay_db` |
| `UPLOAD_FOLDER` | Path for uploaded proof images |
| `CORS_ORIGINS` | Comma-separated allowed origins (or `*`) |
| `FLASK_ENV` | `development` / `production` / `testing` |

## API Overview

Base URL: `/api`. All responses use a standard envelope:

```json
{ "success": true, "message": "Operation successful", "data": {} }
{ "success": false, "message": "Validation error", "errors": {} }
```

### Auth (`/api/auth`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register parent or student |
| POST | `/login` | Returns access + refresh tokens + user |
| POST | `/refresh` | New access token (refresh token required) |
| POST | `/logout` | Blocklist the current token |
| PUT  | `/change-password` | Change password |
| GET  | `/me` | Current user profile |

### Chores (`/api/chores`)
`GET /`, `POST /`, `GET /<id>`, `PUT /<id>`, `DELETE /<id>`,
`PATCH /<id>/status` — workflow: Pending → In Progress → Completed → Verified.
Verifying a chore awards points, updates level, and unlocks badges.

### Tasks (`/api/tasks`)
`POST /upload-proof` — multipart (`chore_id`, `comment`, `image`). Stored in
`uploads/proofs/` and served at `/uploads/proofs/<file>`.

### Rewards (`/api/rewards`)
`GET /`, `POST /`, `POST /redeem`, `GET /redemptions`.

### Leaderboard (`/api/leaderboard?period=weekly|monthly|all-time`)

### Notifications (`/api/notifications`)
`GET /`, `GET /unread-count`, `PATCH /<id>/read`, `PATCH /read-all`.

### Analytics (`/api/analytics/dashboard`) — Chart.js-ready datasets.

### Admin (`/api/admin`)
`GET /users`, `DELETE /users/<id>`, `GET /activity-logs`, `GET /system-stats`.

## Security

- JWT authentication with access/refresh tokens and a DB-backed blocklist.
- bcrypt password hashing.
- Role-Based Access Control via `role_required` decorators.
- Input validation, consistent error handling, configurable CORS.

## Demo Flow

1. Register a parent and a student (set the student's `parent_id`).
2. Parent creates a chore assigned to the student.
3. Student starts it (`PATCH /status` → In Progress) and uploads proof.
4. Parent verifies it (`PATCH /status` → Verified) → points/level/badges update.
5. Student redeems a reward; points are deducted.
