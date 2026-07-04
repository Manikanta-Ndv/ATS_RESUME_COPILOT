from fastapi import APIRouter

from app.schemas import ChatRequest, ChatResponse
from app.services.router_agent import route_query

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
def chat(payload: ChatRequest):
    answer, agent = route_query(
        payload.query,
        resume_text=payload.resume_text,
        jd_text=payload.jd_text,
        missing_skills=payload.missing_skills,
    )
    return {"answer": answer, "agent_used": agent}
