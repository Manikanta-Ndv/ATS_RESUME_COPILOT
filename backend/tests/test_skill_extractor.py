import unittest
from unittest.mock import patch

from app.services.skill_extractor import extract_skills


class SkillExtractorFallbackTests(unittest.TestCase):
    def test_extract_skills_falls_back_when_llm_fails(self):
        text = "I have experience with Python, FastAPI, SQL, Docker, and React."

        with patch(
            "app.services.skill_extractor.chat_json_list",
            side_effect=RuntimeError("Groq client init failed"),
        ):
            skills = extract_skills(text, "resume")

        self.assertTrue(any(skill.lower() == "python" for skill in skills))
        self.assertTrue(any(skill.lower() == "fastapi" for skill in skills))
        self.assertTrue(any(skill.lower() == "docker" for skill in skills))


if __name__ == "__main__":
    unittest.main()
