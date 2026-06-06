# Finance Job Tracker
Track finance internship openings across Europe's top banks and job boards.
AI-powered job matching with DeepSeek.

## Stack
- **Backend**: Python FastAPI + SQLAlchemy + PostgreSQL + ScrapeGraphAI + DeepSeek
- **Frontend**: Next.js 14 (App Router) + shadcn/ui + Vercel
- **Infra**: Docker Compose

## Quick Start

```bash
# 1. Start PostgreSQL
docker compose up -d postgres

# 2. Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # then set DEEPSEEK_API_KEY
uvicorn api.main:app --reload

# 3. Frontend
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 for the dashboard, http://localhost:8000/docs for Swagger.
