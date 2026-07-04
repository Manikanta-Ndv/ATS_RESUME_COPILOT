from app.services.llm_client import chat


def generate_cover_letter(resume_text: str, jd_text: str) -> str:
    prompt = f"""You are a professional cover letter writer.
Write a compelling, specific cover letter based on this resume and job description.
Avoid generic filler - reference real details from both documents.
Keep it under 300 words.

Resume:
{resume_text[:6000]}

Job Description:
{jd_text[:4000]}
"""
    return chat(prompt)


def generate_interview_questions(resume_text: str, jd_text: str) -> str:
    prompt = f"""You are an expert technical interviewer.
Generate 10 interview questions based on this resume and job description -
a mix of technical and behavioral questions, ordered from easier to harder.
Return as a numbered markdown list.

Resume:
{resume_text[:6000]}

Job Description:
{jd_text[:4000]}
"""
    return chat(prompt)


def generate_roadmap(missing_skills: list[str]) -> str:
    if not missing_skills:
        return "No missing skills detected - you're already well matched for this role!"
    skills_list = ", ".join(missing_skills)
    prompt = f"""You are a career coach. Create a practical 30-day learning roadmap
to learn: {skills_list}
Format it week by week (Week 1 through Week 4), with concrete daily/weekly actions
and 1-2 free resources per week where relevant. Return as markdown.
"""
    return chat(prompt)


def review_resume(resume_text: str) -> str:
    prompt = f"""You are an expert resume reviewer. Analyze this resume and return markdown with:
1. Overall strength score out of 10
2. Key strengths (bulleted)
3. Weaknesses (bulleted)
4. Concrete suggestions to improve (bulleted)

Resume:
{resume_text[:8000]}
"""
    return chat(prompt)
