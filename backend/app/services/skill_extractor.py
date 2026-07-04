import re

from app.services.llm_client import chat_json_list


def _heuristic_skills(text: str) -> list[str]:
    """Fallback extraction for when the LLM is unavailable."""
    patterns = [
        r"\b(?:python|java|javascript|typescript|c#|c\+\+|go|rust|ruby|php|swift|kotlin|scala|sql|html|css|bash|powershell)\b",
        r"\b(?:fastapi|django|flask|spring|react|next\.js|node\.js|express|vue|angular|docker|kubernetes|aws|azure|gcp|postgresql|mysql|mongodb|redis|graphql|rest|grpc|pandas|numpy|pytorch|tensorflow|spark|linux|git|jenkins|terraform|ansible)\b",
        r"\b(?:leadership|communication|problem-solving|teamwork|analytical|project management|agile|scrum|mentoring|customer service)\b",
    ]

    found = []
    for pattern in patterns:
        for match in re.finditer(pattern, text, flags=re.IGNORECASE):
            skill = match.group(0).strip()
            if skill.lower() not in {item.lower() for item in found}:
                found.append(skill)
    return found


def extract_skills(text: str, source: str = "resume") -> list[str]:
    """Extract technical + soft skills from resume or JD text using the LLM with a heuristic fallback."""
    prompt = f"""You are an expert HR analyst. Extract every distinct technical skill,
tool, framework, language, and relevant soft skill mentioned in this {source}.
Return them as a flat JSON list of short strings (e.g. "Python", "SQL", "Docker").

Text:
{text[:8000]}
"""
    try:
        skills = chat_json_list(prompt, key="items")
    except Exception:
        skills = []

    # de-duplicate while preserving order, case-insensitively
    seen = set()
    deduped = []
    for s in skills:
        key = s.lower()
        if key not in seen:
            seen.add(key)
            deduped.append(s)

    if deduped:
        return deduped

    return _heuristic_skills(text)
