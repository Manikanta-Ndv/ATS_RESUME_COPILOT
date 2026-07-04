import json

from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas import ColdEmailPreviewRequest, SenderProfile
from app.services.cold_email import generate_email_body, load_recruiters, send_cold_emails

router = APIRouter(prefix="/api/cold-email", tags=["cold-email"])


@router.post("/upload-recruiters")
async def upload_recruiters(file: UploadFile = File(...)):
    file_bytes = await file.read()
    try:
        df = load_recruiters(file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    return {
        "count": len(df),
        "recruiters": df[["Company Name", "HR / Contact Person", "Email ID"]].to_dict(orient="records"),
    }


@router.post("/preview")
def preview(payload: ColdEmailPreviewRequest):
    body = generate_email_body(payload.hr_name, payload.company_name, payload.resume_skills, payload.profile)
    return {"preview": body}


@router.post("/send")
async def send(
    sender_email: str = Form(...),
    app_password: str = Form(...),
    delay_seconds: int = Form(30),
    resume_skills: str = Form("[]"),  # JSON-encoded list
    profile: str = Form(...),  # JSON-encoded SenderProfile
    recruiters_file: UploadFile = File(...),
    resume_file: UploadFile = File(...),
):
    try:
        skills = json.loads(resume_skills)
        profile_obj = SenderProfile(**json.loads(profile))
    except (json.JSONDecodeError, TypeError) as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON in form fields: {e}") from e

    recruiters_bytes = await recruiters_file.read()
    resume_bytes = await resume_file.read()

    try:
        df = load_recruiters(recruiters_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    if len(df) == 0:
        raise HTTPException(status_code=400, detail="No valid recruiter emails found in the uploaded file.")

    results = send_cold_emails(
        df,
        resume_bytes,
        resume_file.filename,
        sender_email,
        app_password,
        skills,
        profile_obj,
        delay_seconds,
    )
    return {"results": results, "total": len(results)}
