import asyncio
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from db import get_db
from db.models import JobListing
from ai.deepseek_client import analyze_cv_fit

router = APIRouter(prefix="/api/match", tags=["match"])


def parse_cv(file: UploadFile) -> str:
    try:
        if file.filename and file.filename.endswith(".pdf"):
            from PyPDF2 import PdfReader
            reader = PdfReader(file.file)
            return "\n".join(
                page.extract_text() or "" for page in reader.pages
            )[:10000]
        elif file.filename and file.filename.endswith(".docx"):
            from docx import Document
            doc = Document(file.file)
            return "\n".join(p.text for p in doc.paragraphs)[:10000]
        else:
            raise HTTPException(
                status_code=400, detail="Only PDF and DOCX files supported"
            )
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error parsing file: {e}")


@router.post("/cv-to-all")
async def match_cv_to_all(
    file: UploadFile = File(...), db: AsyncSession = Depends(get_db)
):
    cv_text = parse_cv(file)

    result = await db.execute(
        select(JobListing)
        .where(JobListing.is_active.is_(True))
        .order_by(JobListing.scraped_at.desc())
        .limit(50)
    )
    jobs = result.scalars().all()

    if not jobs:
        return {"results": [], "message": "No active jobs to match"}

    async def _score(job: JobListing) -> dict:
        try:
            analysis = await asyncio.to_thread(
                analyze_cv_fit, cv_text, job.description or ""
            )
            return {
                "job_id": job.id,
                "job_title": job.title,
                "company": job.company,
                "location": job.location,
                **analysis,
            }
        except Exception as e:
            return {
                "job_id": job.id,
                "job_title": job.title,
                "company": job.company,
                "location": job.location,
                "error": str(e),
            }

    # Limit concurrency to be polite to the DeepSeek API
    semaphore = asyncio.Semaphore(8)

    async def _bounded(job: JobListing) -> dict:
        async with semaphore:
            return await _score(job)

    results = await asyncio.gather(*(_bounded(j) for j in jobs))

    return {"results": list(results), "total": len(results)}
