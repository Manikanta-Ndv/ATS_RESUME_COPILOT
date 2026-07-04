from app.services.ats_score import calculate_ats_score
from app.services.generators import generate_roadmap, review_resume
from app.services.llm_client import chat
from app.services.rag_store import search_documents
from app.services.skill_extractor import extract_skills

_VALID_AGENTS = {"resume_agent", "ats_agent", "career_agent", "rag_agent"}


def _classify(query: str) -> str:
    prompt = f"""Classify this user query into exactly one category:
- resume_agent: general resume quality feedback
- ats_agent: how well the resume matches a specific job description
- career_agent: what skills to learn / roadmap
- rag_agent: anything else, or a specific factual question about the resume/JD content

Return ONLY the category word, nothing else.

Query: {query}"""
    label = chat(prompt).strip().lower()
    for valid in _VALID_AGENTS:
        if valid in label:
            return valid
    return "rag_agent"


def route_query(query: str, resume_text: str = "", jd_text: str = "", missing_skills: list[str] | None = None) -> tuple[str, str]:
    """Returns (answer, agent_used)."""
    missing_skills = missing_skills or []
    agent = _classify(query)

    if agent == "resume_agent" and resume_text:
        return review_resume(resume_text), agent

    if agent == "ats_agent" and resume_text and jd_text:
        resume_skills = extract_skills(resume_text, "resume")
        jd_skills = extract_skills(jd_text, "job description")
        result = calculate_ats_score(resume_skills, jd_skills, resume_text, jd_text)
        summary = (
            f"Your ATS match score is {result['ats_score']}%. "
            f"Keyword match: {result['keyword_score']}%, semantic fit: {result['semantic_score']}%. "
            f"Missing skills: {', '.join(result['missing_skills']) or 'none'}."
        )
        return summary, agent

    if agent == "career_agent" and missing_skills:
        return generate_roadmap(missing_skills), agent

    # Fall back to RAG over whatever's been stored (resume + JD)
    chunks = search_documents(query, top_k=3)
    context = "\n\n".join(chunks) if chunks else "No stored context available."
    prompt = f"""You are a helpful career assistant. Use the context to answer the question.
If the context doesn't contain the answer, say so honestly.

Context:
{context}

Question: {query}
Answer:"""
    return chat(prompt), "rag_agent"
