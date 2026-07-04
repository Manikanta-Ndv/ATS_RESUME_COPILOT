from fastapi import APIRouter, File, HTTPException, UploadFile

from app.services.text_extract import extract_text

router = APIRouter(prefix="/api/resume", tags=["resume"])


@router.post("/parse")
async def parse_resume(file: UploadFile = File(...)):
    file_bytes = await file.read()
    try:
        text = extract_text(file.filename, file_bytes)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e

    if not text.strip():
        raise HTTPException(status_code=422, detail="Could not extract any text from this file. Is it a scanned image?")

    return {"resume_text": text}
