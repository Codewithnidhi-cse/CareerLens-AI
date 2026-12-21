
import os

from account import router as account_router
from admin import router as admin_router
from fastapi import (
    FastAPI,
    UploadFile,
    File,
    Form,
    Depends,
    HTTPException
)

from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from pathlib import Path

from auth import get_current_user
from analyzer import extract_pdf_text, analyze_resume

from database import (
    init_db,
    save_analysis,
    get_history,
    get_analysis,
    delete_analysis
)

load_dotenv(Path(__file__).with_name(".env"))


@asynccontextmanager
async def lifespan(app):
    init_db()
    yield


app = FastAPI(
    title="CareerLens AI",
    description="Secure AI Career Intelligence Platform",
    version="2.0.0",
    lifespan=lifespan
)

app.include_router(admin_router)
app.include_router(account_router)


# Local and production frontend URLs
allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
    "https://careerlens-ai-tan.vercel.app"
]

production_origins = [
    origin.strip().rstrip("/")
    for origin in os.getenv("FRONTEND_URL", "").split(",")
    if origin.strip()
]

allowed_origins.extend(production_origins)


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Authorization", "Content-Type"]
)


@app.get("/")
def home():
    return {
        "message": "CareerLens AI Backend is running",
        "status": "success",
        "version": "2.0.0"
    }


@app.get("/api/me")
def profile(user=Depends(get_current_user)):
    return {
        "id": user["id"],
        "email": user["email"]
    }


@app.post("/api/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    job_title: str = Form("Internship"),
    user=Depends(get_current_user)
):
    if not (resume.filename or "").lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF resume."
        )

    if len(job_description.strip()) < 20:
        raise HTTPException(
            status_code=400,
            detail="Please enter a detailed job description."
        )

    if len(job_description) > 30000:
        raise HTTPException(
            status_code=400,
            detail="Job description is too long."
        )

    if len(job_title) > 200:
        raise HTTPException(
            status_code=400,
            detail="Job title is too long."
        )

    content = await resume.read(
        10 * 1024 * 1024 + 1
    )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Maximum file size is 10 MB."
        )

    try:
        resume_text = await run_in_threadpool(
            extract_pdf_text,
            content
        )

    except Exception:
        raise HTTPException(
            status_code=400,
            detail="Unable to read this PDF."
        )

    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the PDF."
        )

    if len(resume_text) > 100000:
        raise HTTPException(
            status_code=400,
            detail="Resume contains too much text."
        )

    try:
        result = await run_in_threadpool(
            analyze_resume,
            resume_text,
            job_description
        )

        result["filename"] = resume.filename
        result["job_title"] = job_title

        analysis_id = await run_in_threadpool(
            save_analysis,
            resume.filename,
            job_title,
            result,
            user
        )

        result["id"] = analysis_id

        return result

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume analysis failed."
        )


@app.get("/api/history")
def history(user=Depends(get_current_user)):
    return get_history(user)


@app.get("/api/history/{analysis_id}")
def history_details(
    analysis_id: int,
    user=Depends(get_current_user)
):
    result = get_analysis(analysis_id, user)

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    return result


@app.delete("/api/history/{analysis_id}")
def remove_history(
    analysis_id: int,
    user=Depends(get_current_user)
):
    if not delete_analysis(analysis_id, user):
        raise HTTPException(
            status_code=404,
            detail="Analysis not found."
        )

    return {
        "message": "Analysis deleted successfully"
    }
