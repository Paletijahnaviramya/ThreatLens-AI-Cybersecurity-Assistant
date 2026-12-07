# ThreatLens – AI Cybersecurity Assistant

A hackathon-ready full-stack starter project that analyzes suspicious URLs, phishing-style emails, and login activity. It explains warning signs, assigns an illustrative risk score, recommends protective actions, and stores scan history.

## Technology stack
- Frontend: React, Vite, Tailwind CSS, Recharts, Lucide React
- Backend: Python, FastAPI, Uvicorn, Pydantic
- Database: SQLite (zero setup; easy to replace with PostgreSQL/Supabase)
- AI: Google Gemini REST API (optional); deterministic rule-based fallback works without an API key
- HTTP: Fetch API / HTTPX

## Project structure
```text
ThreatLens/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── schemas.py
│   │   └── analyzer.py
│   ├── requirements.txt
│   └── .env.example
└── README.md
```

## Requirements
- Python 3.10+
- Node.js 18+ and npm
- Optional: Google Gemini API key

## Run the backend (Windows PowerShell)
Open a terminal in the `ThreatLens` folder:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

Backend: http://127.0.0.1:8000  
Interactive API docs: http://127.0.0.1:8000/docs

If PowerShell blocks activation, use:
```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

## Run the frontend
Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## Enable Gemini (optional)
1. Create a Gemini API key in Google AI Studio.
2. Open `backend/.env`.
3. Set `GEMINI_API_KEY=your_key_here`.
4. Restart the backend.

Without a key, ThreatLens still works using its built-in rule-based analyzer. Never commit `.env` or expose API keys in frontend code.

## Features
- URL scan: checks HTTPS, IP-address hosts, URL shorteners, suspicious terms, unusual URL length and punycode.
- Email scan: detects urgency, credential requests, suspicious links and common phishing language.
- Login activity: evaluates unusual country, unfamiliar device, repeated failed attempts and impossible-travel flags from submitted sample data.
- Risk scoring: transparent illustrative scoring with Low / Medium / High / Critical labels.
- AI explanation: Gemini may improve the written explanation; the risk score is still calculated by transparent rules.
- History and dashboard statistics: saved in local SQLite database.

## API endpoints
- `GET /api/health`
- `GET /api/stats`
- `GET /api/history?limit=50`
- `POST /api/scan/url`
- `POST /api/scan/email`
- `POST /api/scan/login`

## Important safety and project limitations
- This is an educational prototype, not a certified security product.
- A high score is a warning, not proof of compromise. A low score does not prove safety.
- URL checks are heuristic and do not visit the submitted website or query a commercial threat-intelligence database.
- Login monitoring uses information supplied by the user/demo dataset; it does not monitor accounts automatically.
- Do not submit real passwords, private emails, confidential data, or live sensitive incident details.
- Never use the tool to test systems without authorization.
- For production, add authentication, rate limiting, audit logging, secure deployment, threat-intelligence feeds, domain reputation checks, robust validation, and expert security review.
