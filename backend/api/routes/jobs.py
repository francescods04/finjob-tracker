from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from db import get_db
from db.models import JobListing

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.get("")
async def list_jobs(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    location: str | None = None,
    company: str | None = None,
    keyword: str | None = None,
    internship_only: bool = True,
    db: AsyncSession = Depends(get_db),
):
    query = select(JobListing)

    if internship_only:
        query = query.where(JobListing.internship.is_(True))
    if location:
        query = query.where(JobListing.location.ilike(f"%{location}%"))
    if company:
        query = query.where(JobListing.company.ilike(f"%{company}%"))
    if keyword:
        query = query.where(
            (JobListing.title.ilike(f"%{keyword}%"))
            | (JobListing.description.ilike(f"%{keyword}%"))
        )

    query = query.order_by(JobListing.scraped_at.desc())

    count_query = select(func.count()).select_from(query.subquery())
    total = (await db.execute(count_query)).scalar()

    offset = (page - 1) * limit
    result = await db.execute(query.offset(offset).limit(limit))
    jobs = result.scalars().all()

    return {
        "jobs": [job_to_dict(j) for j in jobs],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": max(1, -(-total // limit)),
    }


@router.get("/{job_id}")
async def get_job(job_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(JobListing).where(JobListing.id == job_id)
    )
    job = result.scalar_one_or_none()
    if not job:
        return {"error": "Not found"}, 404
    return job_to_dict(job)


def job_to_dict(job: JobListing) -> dict:
    result = {
        "id": job.id,
        "title": job.title,
        "company": job.company,
        "location": job.location,
        "description": job.description,
        "url": job.url,
        "source_site": job.source_site,
        "posted_date": job.posted_date.isoformat() if job.posted_date else None,
        "scraped_at": job.scraped_at.isoformat(),
        "is_active": job.is_active,
        "requirements": job.requirements or [],
        "salary_range": job.salary_range,
        "internship": job.internship,
    }
    # Include rich details from raw_data
    if job.raw_data:
        for key in ["duration", "start_date", "closing_date", "qualifications", "benefits", "application_process"]:
            if job.raw_data.get(key):
                result[key] = job.raw_data[key]
    return result
