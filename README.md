# CHOREPLAY — Gamified Household Chore Management Platform

CHOREPLAY helps families manage household chores during school holidays. Parents assign tasks, students complete them for points and rewards, and gamification keeps everyone motivated.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Tailwind CSS, Framer Motion, Chart.js, Axios |
| Backend | Python 3.13, Flask, Flask-RESTX, SQLAlchemy, JWT |
| Database | SQLite (dev), PostgreSQL (production) |

## Quick Start

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
flask --app run db upgrade
flask --app run seed
flask --app run create-admin   # optional
python run.py                  # http://localhost:5000
```

Swagger docs: [http://localhost:5000/api/docs](http://localhost:5000/api/docs)

### Frontend

```bash
npm install
npm run dev                    # http://localhost:5173
```

Set `VITE_API_URL=http://localhost:5000/api` in `.env` if needed.

## Features

- **Auth** — Register/login as Parent, Student, or Admin (JWT + refresh tokens)
- **Parent–Student linking** — Add children, link existing accounts, parent email on student registration
- **Chore workflow** — Pending → In Progress → Completed → Verified
- **Gamification** — Points, levels, badges, reward redemption
- **Auto-assignment** — Smart chore templates, student preferences, scheduled generation
- **Analytics** — Chart.js dashboards and reports
- **Admin** — User management, system stats, reward/chore oversight
- **Settings** — Persisted notification preferences per user

## Testing

```bash
# Backend (pytest)
cd backend && FLASK_ENV=testing ./venv/bin/python -m pytest tests/ -v

# Frontend (Vitest)
npm test
```

## Project Structure

```
CHOREPLAY/
├── src/                 # React frontend
│   ├── components/      # UI, layout, charts
│   ├── pages/           # Route pages
│   ├── context/         # Auth + App state
│   └── services/api.js  # Axios API client
├── backend/
│   ├── app/
│   │   ├── models/        # SQLAlchemy models
│   │   ├── routes/        # RESTX namespaces
│   │   ├── services/      # Business logic
│   │   └── controllers/   # HTTP handlers
│   └── tests/             # pytest suite
└── README.md
```

## Environment Variables

See `backend/.env.example` and `.env.example` for configuration options.

## License

Private project — all rights reserved.
