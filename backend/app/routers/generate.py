from fastapi import APIRouter

from app.schemas import ResumeReviewRequest, RoadmapRequest, TextPairRequest
from app.services.generators import (
    generate_cover_letter,
    generate_interview_questions,
    generate_roadmap,
    review_resume,
)

router = APIRouter(prefix="/api/generate", tags=["generate"])


@router.post("/cover-letter")
def cover_letter(payload: TextPairRequest):
    return {"result": generate_cover_letter(payload.resume_text, payload.jd_text)}


@router.post("/interview-questions")
def interview_questions(payload: TextPairRequest):
    return {"result": generate_interview_questions(payload.resume_text, payload.jd_text)}


@router.post("/roadmap")
def roadmap(payload: RoadmapRequest):
    return {"result": generate_roadmap(payload.missing_skills)}


@router.post("/resume-review")
def resume_review(payload: ResumeReviewRequest):
    return {"result": review_resume(payload.resume_text)}
