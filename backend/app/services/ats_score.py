import re
from functools import lru_cache

from sentence_transformers import SentenceTransformer, util


@lru_cache
def get_embedding_model() -> SentenceTransformer:
    # Loaded once per process instead of once per import, and shared with rag_store.
    return SentenceTransformer("all-MiniLM-L6-v2")


def semantic_similarity(resume_text: str, jd_text: str) -> float:
    model = get_embedding_model()
    resume_embedding = model.encode(resume_text, convert_to_tensor=True)
    jd_embedding = model.encode(jd_text, convert_to_tensor=True)
    similarity = util.cos_sim(resume_embedding, jd_embedding)
    return round(float(similarity) * 100, 2)


_YEARS_PATTERNS = [
    r"(\d+)\+?\s*-?\s*(?:to\s*\d+\s*)?years?\s*(?:of\s*)?experience",
    r"minimum\s*(?:of\s*)?(\d+)\s*years?",
    r"at\s*least\s*(\d+)\s*years?",
    r"(\d+)\+?\s*yrs?\b",
    r"experience\s*(?:of\s*)?(\d+)\s*\+?\s*years?",
]


def _extract_years(text: str) -> int:
    lowered = text.lower()
    for pattern in _YEARS_PATTERNS:
        match = re.search(pattern, lowered)
        if match:
            return int(match.group(1))
    return 0


def check_experience_match(resume_text: str, jd_text: str) -> tuple[int, str]:
    required = _extract_years(jd_text)
    available = _extract_years(resume_text)

    if required == 0:
        return 100, "No specific experience requirement found in the job description."
    if available >= required:
        return 100, f"Required: {required}+ years | You have: {available} years"
    if available > 0:
        score = round((available / required) * 100)
        return score, f"Required: {required}+ years | You have: {available} years"
    return 50, f"Required: {required}+ years | Could not detect years of experience in resume text."


_EDUCATION_LEVELS = {
    "phd": 5, "doctorate": 5,
    "m.tech": 4, "mtech": 4, "m.e": 4, "masters": 4, "master's": 4, "mba": 4, "msc": 4, "m.sc": 4,
    "b.tech": 3, "btech": 3, "b.e": 3, "bachelor": 3, "bachelor's": 3, "bsc": 3, "b.sc": 3,
    "undergraduate degree": 3, "degree": 3,
    "diploma": 2,
    "12th": 1, "hsc": 1, "intermediate": 1,
    "10th": 0, "ssc": 0,
}


def check_education_match(resume_text: str, jd_text: str) -> tuple[int, str]:
    jd_lower = jd_text.lower()
    resume_lower = resume_text.lower()

    jd_level, jd_label = 0, "Not specified"
    for label, level in _EDUCATION_LEVELS.items():
        if label in jd_lower and level > jd_level:
            jd_level, jd_label = level, label.upper()

    resume_level, resume_label = 0, "Not found"
    for label, level in _EDUCATION_LEVELS.items():
        if label in resume_lower and level > resume_level:
            resume_level, resume_label = level, label.upper()

    if jd_level == 0:
        return 100, "No specific education requirement in the job description."
    if resume_level >= jd_level:
        return 100, f"Required: {jd_label} | You have: {resume_label}"
    return 50, f"Required: {jd_label} | You have: {resume_label}"


def check_resume_format(resume_text: str) -> tuple[int, list[str], list[str]]:
    score = 100
    issues: list[str] = []
    suggestions: list[str] = []

    if len(resume_text) < 200:
        score -= 30
        issues.append("Resume text is very short - the ATS may not be reading it correctly.")
        suggestions.append("Make sure your resume isn't just an image; add more text content.")

    for section in ("experience", "education", "skills"):
        if section not in resume_text.lower():
            score -= 15
            issues.append(f"Missing a clear '{section.upper()}' section heading.")
            suggestions.append(f"Add an explicit '{section.upper()}' section heading.")

    has_contact = any(c in resume_text.lower() for c in ("@", "phone", "linkedin", "github"))
    if not has_contact:
        score -= 10
        issues.append("No contact information detected.")
        suggestions.append("Add your email, phone number, and LinkedIn/GitHub links.")

    if len(resume_text.split()) < 100:
        score -= 20
        issues.append("Resume content seems too short overall.")
        suggestions.append("Expand your experience and skills sections with more detail.")

    if not issues:
        issues.append("Resume format looks good!")

    return max(score, 0), issues, suggestions


def calculate_ats_score(
    resume_skills: list[str],
    jd_skills: list[str],
    resume_text: str = "",
    jd_text: str = "",
) -> dict:
    resume_set = {s.lower() for s in resume_skills}
    jd_set = {s.lower() for s in jd_skills}

    matched = resume_set & jd_set
    missing = jd_set - resume_set

    keyword_score = round((len(matched) / len(jd_set)) * 100) if jd_set else 0

    if resume_text and jd_text:
        semantic_score = semantic_similarity(resume_text, jd_text)
        experience_score, experience_msg = check_experience_match(resume_text, jd_text)
        education_score, education_msg = check_education_match(resume_text, jd_text)
        format_score, format_issues, format_suggestions = check_resume_format(resume_text)
    else:
        semantic_score = 0.0
        experience_score, experience_msg = 0, "No data"
        education_score, education_msg = 0, "No data"
        format_score, format_issues, format_suggestions = 0, [], []

    final_score = round(
        keyword_score * 0.30
        + semantic_score * 0.30
        + experience_score * 0.20
        + education_score * 0.10
        + format_score * 0.10
    )

    return {
        "ats_score": final_score,
        "keyword_score": keyword_score,
        "semantic_score": semantic_score,
        "experience_score": experience_score,
        "experience_msg": experience_msg,
        "education_score": education_score,
        "education_msg": education_msg,
        "format_score": format_score,
        "format_issues": format_issues,
        "format_suggestions": format_suggestions,
        "matched_skills": sorted(matched),
        "missing_skills": sorted(missing),
        "total_jd_skills": len(jd_set),
        "total_matched": len(matched),
    }
