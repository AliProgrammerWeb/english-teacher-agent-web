# English Teacher Agent

A local web app using React + TypeScript + Vite, FastAPI, MongoDB, and Ollama.

## Requirements
- Python 3.10+
- Node.js 20+
- MongoDB Community Server running locally
- Ollama running locally, with your model downloaded

## 1. Backend setup (Windows PowerShell)

Open a terminal in `backend`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` if needed. The default model is `business-agent:latest`.
Make sure Ollama can see that model:

```powershell
ollama list
```

Start the API:

```powershell
uvicorn app.main:app --reload
```

API: http://127.0.0.1:8000  
API docs: http://127.0.0.1:8000/docs

## 2. Frontend setup

Open a second terminal in `frontend`:

```powershell
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Features in this MVP
- Dashboard with vocabulary totals
- Generate an explanation for a word using Ollama
- Save explanations to MongoDB
- Browse and search saved vocabulary
- Delete saved vocabulary
- Health/status check for the API

## Notes
- MongoDB database: `english_teacher`
- Collection: `vocabulary`
- Ollama and MongoDB must be running locally.
- The model response is stored as text for this first version. Structured JSON, grammar lessons, tests, speaking practice, authentication, and progress tracking can be added in later versions.
