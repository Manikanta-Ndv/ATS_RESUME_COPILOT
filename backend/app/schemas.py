from typing import Optional
from pydantic import BaseModel, Field


class ATSRequest(BaseModel):
    resume_text: str
    jd_text: str


class ATSResult(BaseModel):
    ats_score: int
    keyword_score: int
    semantic_score: float
    experience_score: int
    experience_msg: str
    education_score: int
    education_msg: str
    format_score: int
    format_issues: list[str]
    format_suggestions: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    total_jd_skills: int
    total_matched: int


class TextPairRequest(BaseModel):
    resume_text: str
    jd_text: str


class ResumeReviewRequest(BaseModel):
    resume_text: str


class RoadmapRequest(BaseModel):
    missing_skills: list[str]


class ChatRequest(BaseModel):
    query: str
    resume_text: str = ""
    jd_text: str = ""
    missing_skills: list[str] = Field(default_factory=list)


class ChatResponse(BaseModel):
    answer: str
    agent_used: str


class SenderProfile(BaseModel):
    """The user's own info - filled in by them, never hardcoded."""
    full_name: str
    phone: Optional[str] = ""
    email: str
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    target_roles: str = "relevant roles"
    highlight_projects: Optional[str] = ""
    years_experience_summary: Optional[str] = ""


class ColdEmailPreviewRequest(BaseModel):
    hr_name: str
    company_name: str
    resume_skills: list[str] = Field(default_factory=list)
    profile: SenderProfile


class ColdEmailSendRequest(BaseModel):
    sender_email: str
    app_password: str
    resume_skills: list[str] = Field(default_factory=list)
    profile: SenderProfile
    delay_seconds: int = 30
