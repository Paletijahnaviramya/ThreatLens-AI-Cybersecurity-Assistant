from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
from .database import init_db, save_scan, get_history, get_stats
from .schemas import URLScanRequest, EmailScanRequest, LoginScanRequest
from .analyzer import analyze_url, analyze_email, analyze_login

load_dotenv()
app = FastAPI(title="ThreatLens API", version="1.0.0",
              description="Educational cybersecurity analysis prototype.")

origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware, allow_origins=[origin, "http://127.0.0.1:5173"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"]
)

@app.on_event("startup")
def startup():
    init_db()

def persist(kind, subject, result):
    scan_id = save_scan(kind, subject, result)
    result["id"] = scan_id
    return result

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "ThreatLens API"}

@app.get("/api/stats")
def stats():
    return get_stats()

@app.get("/api/history")
def history(limit: int = 50):
    return get_history(limit)

@app.post("/api/scan/url")
async def scan_url(payload: URLScanRequest):
    try:
        result = await analyze_url(payload.url)
        return persist("URL", payload.url, result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="URL analysis failed. Please try again.") from exc

@app.post("/api/scan/email")
async def scan_email(payload: EmailScanRequest):
    try:
        result = await analyze_email(payload.subject, payload.sender, payload.body)
        return persist("Email", payload.subject or payload.sender or "Email scan", result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Email analysis failed. Please try again.") from exc

@app.post("/api/scan/login")
async def scan_login(payload: LoginScanRequest):
    try:
        result = await analyze_login(payload)
        return persist("Login", f"{payload.location} / {payload.device}", result)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Login analysis failed. Please try again.") from exc
