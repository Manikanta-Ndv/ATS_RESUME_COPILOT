from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import ats, chat, cold_email, generate, resume

settings = get_settings()

app = FastAPI(
    title="AI Recruitment Copilot API",
    description="Backend for resume ATS scoring, cover letters, interview prep, and a career chatbot.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume.router)
app.include_router(ats.router)
app.include_router(generate.router)
app.include_router(chat.router)
app.include_router(cold_email.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
