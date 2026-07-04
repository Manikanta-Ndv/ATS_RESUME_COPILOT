# AI Recruitment Copilot v2

An AI-powered assistant that helps job seekers improve resume quality, increase ATS compatibility, and prepare for applications with tailored support.

## Features
- ATS score calculation for resumes against job descriptions
- Skill gap analysis and missing-skill detection
- Tailored cover letter generation
- Interview question generation for technical and behavioral prep
- Learning roadmap generation for career growth
- AI career chatbot with retrieval-augmented generation (RAG)
- Recruiter outreach workflow for cold email campaigns

## Tech Stack

### Backend
- FastAPI
- Python
- Groq API for LLM-based generation
- sentence-transformers for semantic matching
- Qdrant for vector search and RAG storage
- pdfplumber and python-docx for resume parsing
- pandas and openpyxl for data handling

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- Zustand for state management
- Recharts for score visualization

## Project layout

```
backend/    FastAPI app (ATS scoring, skill extraction, generators, RAG chat, cold email)
frontend/   Next.js app (the UI)
```

## Running it

### 1. Backend

```bash
cd backend
python -m venv .venv
```

On macOS/Linux:

```bash
source .venv/bin/activate
```

On Windows PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Or on Windows Command Prompt:

```cmd
.venv\Scripts\activate.bat
```

Then:

```bash
pip install -r requirements.txt
cp .env.example .env
# edit .env and add your GROQ_API_KEY (free at https://console.groq.com)
uvicorn app.main:app --reload --port 8000
```

API docs will be at http://localhost:8000/docs

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000.

## Features

| Page | What it does |
|---|---|
| Scan | Upload resume + paste JD → weighted ATS score (keywords, semantic similarity, experience, education, format) |
| Cover Letter | Generates a tailored cover letter |
| Interview Prep | 10 likely interview questions, technical + behavioral |
| Roadmap | 30-day plan to close the missing-skill gap found in the scan |
| Career Chat | RAG chatbot over your resume + JD, routed to the right specialist (resume review / ATS / roadmap / general Q&A) |
| Outreach | Bulk-email a recruiter list (from an Excel sheet) with your resume attached, via your own Gmail + App Password |

## A note on the Outreach feature

Sending unsolicited bulk email is easy to get wrong. This tool sends through
**your own** Gmail account with **your own** App Password (nothing is proxied
through a third-party server), and defaults to a 30-second delay between sends.
Use it for real job outreach to people who'd reasonably expect that email, not
for mass unsolicited spam — beyond the ethics of it, most mail providers will
throttle or suspend an account that sends fast, low-relevance blasts.

## Known limitations / good next steps

- The `/api/cold-email/send` endpoint blocks for the full duration of sending
  (recipients × delay). For a longer list, this should become a background job
  with a status-polling endpoint instead.
- Skill extraction and experience/education parsing are still heuristic +
  LLM-based; they'll occasionally miss unusual phrasing.
- No auth/user accounts - this is built for single-user local use.
