from fastapi import APIRouter, HTTPException

from app.schemas import ATSRequest, ATSResult
from app.services.ats_score import calculate_ats_score
from app.services.rag_store import store_document
from app.services.skill_extractor import extract_skills

router = APIRouter(prefix="/api/ats", tags=["ats"])


@router.post("/analyze", response_model=ATSResult)
def analyze(payload: ATSRequest):
    if not payload.resume_text.strip() or not payload.jd_text.strip():
        raise HTTPException(status_code=400, detail="Both resume_text and jd_text are required.")

    resume_skills = extract_skills(payload.resume_text, "resume")
    jd_skills = extract_skills(payload.jd_text, "job description")
    result = calculate_ats_score(resume_skills, jd_skills, payload.resume_text, payload.jd_text)

    # Feed the chatbot's knowledge base while we're here.
    store_document(payload.resume_text, {"type": "resume"})
    store_document(payload.jd_text, {"type": "jd"})

    return result
