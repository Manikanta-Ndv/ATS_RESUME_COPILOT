import re
import smtplib
import ssl
import time
from email.mime.application import MIMEApplication
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import pandas as pd

from app.schemas import SenderProfile

_PERSONAL_DOMAINS = {
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com",
    "icloud.com", "live.com", "aol.com", "protonmail.com",
}


def _extract_email(value) -> str | None:
    if pd.isna(value):
        return None
    text = str(value)
    if "apply via link" in text.lower() or "linkedin dm" in text.lower():
        return None
    found = re.findall(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}", text)
    if not found:
        return None
    email = found[0].strip().lower()
    if email.split("@")[-1] in _PERSONAL_DOMAINS:
        return None
    return email


def load_recruiters(file_bytes: bytes) -> pd.DataFrame:
    """Expects an Excel file with columns: Company Name, HR / Contact Person, Email ID."""
    import io

    df = pd.read_excel(io.BytesIO(file_bytes))
    required = {"Company Name", "HR / Contact Person", "Email ID"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Excel file is missing required columns: {', '.join(missing)}")

    df["clean_email"] = df["Email ID"].apply(_extract_email)
    df = df[df["clean_email"].notna()].copy()
    df["Email ID"] = df["clean_email"]
    df = df.drop(columns=["clean_email"]).drop_duplicates(subset=["Email ID"])
    return df


def generate_email_body(hr_name: str, company_name: str, resume_skills: list[str], profile: SenderProfile) -> str:
    """
    Builds a cold outreach email using the SENDER'S OWN profile info,
    supplied at request time - nothing here is hardcoded to any individual.
    """
    skills_str = ", ".join(resume_skills) if resume_skills else "relevant technical skills (see attached resume)"

    experience_line = f"\n{profile.years_experience_summary}\n" if profile.years_experience_summary else ""
    projects_line = f"\nKey Projects:\n{profile.highlight_projects}\n" if profile.highlight_projects else ""

    contact_lines = [f"Best Regards,\n{profile.full_name}"]
    if profile.phone:
        contact_lines.append(f"Phone: {profile.phone}")
    contact_lines.append(f"Email: {profile.email}")
    if profile.linkedin:
        contact_lines.append(f"LinkedIn: {profile.linkedin}")
    if profile.github:
        contact_lines.append(f"GitHub: {profile.github}")

    return f"""Hi {hr_name},

I came across opportunities at {company_name} and would like to express my interest in {profile.target_roles}.
{experience_line}
Technical Skills:
{skills_str}
{projects_line}
I have attached my resume for your review and would be grateful for the opportunity to discuss how I could contribute to your team.

Thank you for your time and consideration.

{chr(10).join(contact_lines)}
"""


def send_cold_emails(
    recruiters_df: pd.DataFrame,
    resume_bytes: bytes,
    resume_filename: str,
    sender_email: str,
    app_password: str,
    resume_skills: list[str],
    profile: SenderProfile,
    delay_seconds: int = 30,
) -> list[dict]:
    results = []
    context = ssl.create_default_context()

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=context) as server:
        server.login(sender_email, app_password)

        for _, row in recruiters_df.iterrows():
            hr_name = str(row["HR / Contact Person"]).strip()
            company_name = str(row["Company Name"]).strip()
            receiver_email = str(row["Email ID"]).strip()

            msg = MIMEMultipart()
            msg["From"] = sender_email
            msg["To"] = receiver_email
            msg["Subject"] = f"Application for {profile.target_roles}"
            msg.attach(MIMEText(generate_email_body(hr_name, company_name, resume_skills, profile), "plain"))

            attachment = MIMEApplication(resume_bytes, Name=resume_filename)
            attachment["Content-Disposition"] = f'attachment; filename="{resume_filename}"'
            msg.attach(attachment)

            try:
                server.send_message(msg)
                results.append({"hr_name": hr_name, "company": company_name, "email": receiver_email, "status": "sent"})
                time.sleep(delay_seconds)
            except Exception as e:  # noqa: BLE001 - we want to report every failure, not stop the batch
                results.append({"hr_name": hr_name, "company": company_name, "email": receiver_email, "status": f"failed: {e}"})

    return results
