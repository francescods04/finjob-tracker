"""Updated scheduler with 297 verified sources and rate-limited batching."""

import asyncio
from datetime import datetime, timedelta
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from db import async_session
from db.models import JobListing, ScrapeSource, ScrapeLog
from sqlalchemy import select
from scraper.engines.focused_sources import FOCUSED_SOURCES
from scraper.scrapygraph import scrape_jobs

scheduler = AsyncIOScheduler()

RECENT_WINDOW = timedelta(hours=6)


async def is_duplicate(url: str) -> bool:
    async with async_session() as session:
        result = await session.execute(
            select(JobListing).where(JobListing.url == url)
        )
        return result.scalar_one_or_none() is not None


async def recently_scraped(source_name: str) -> bool:
    async with async_session() as session:
        result = await session.execute(
            select(ScrapeLog).where(
                ScrapeLog.source_id == 0
            ).order_by(ScrapeLog.timestamp.desc()).limit(1)
        )
        log = result.scalar_one_or_none()
        if log and log.timestamp:
            return datetime.utcnow() - log.timestamp < RECENT_WINDOW
        return False


async def save_job(job_data: dict) -> JobListing | None:
    url = job_data.get("url", "")
    if not url or await is_duplicate(url):
        return None
    async with async_session() as session:
        job = JobListing(
            title=job_data.get("title", "Unknown"),
            company=job_data.get("company", "Unknown"),
            location=job_data.get("location"),
            description=job_data.get("description"),
            url=url,
            source_site=job_data.get("source_site", "unknown"),
            posted_date=job_data.get("posted_date"),
            scraped_at=datetime.utcnow(),
            raw_data=job_data,
            requirements=job_data.get("requirements"),
            salary_range=job_data.get("salary"),
            internship=job_data.get("internship", False),
        )
        session.add(job)
        await session.commit()
        return job


async def scrape_batch(sources: list[dict], batch_size: int = 10) -> dict:
    total_found = 0
    total_new = 0
    errors = 0

    for i in range(0, len(sources), batch_size):
        batch = sources[i : i + batch_size]
        tasks = [scrape_jobs(s["url"], s["name"]) for s in batch]
        results = await asyncio.gather(*tasks, return_exceptions=True)

        for source, result in zip(batch, results):
            if isinstance(result, Exception):
                errors += 1
                continue

            found = len(result)
            new_count = 0
            for job_data in result:
                job_data.setdefault("company", source["company"])
                job_data.setdefault("source_site", source["name"])
                job_data.setdefault("internship", True)
                saved = await save_job(job_data)
                if saved:
                    new_count += 1

            total_found += found
            total_new += new_count

            async with async_session() as session:
                log = ScrapeLog(
                    source_id=0,
                    jobs_found=found,
                    new_jobs=new_count,
                    timestamp=datetime.utcnow(),
                )
                session.add(log)
                await session.commit()

        await asyncio.sleep(1)

    return {"total_found": total_found, "total_new": total_new, "errors": errors}


async def run_scrape_job(limit: int | None = None):
    print(f"[{datetime.utcnow()}] Starting scrape on {len(FOCUSED_SOURCES)} sources...")

    sources = FOCUSED_SOURCES
    if limit:
        sources = sources[:limit]

    result = await scrape_batch(sources, batch_size=5)

    print(
        f"[{datetime.utcnow()}] Done. {result['total_found']} found, "
        f"{result['total_new']} new, {result['errors']} errors"
    )
    return result


async def run_scrape_job_sync():
    return await run_scrape_job(limit=20)


def start_scheduler():
    scheduler.add_job(
        run_scrape_job_sync,
        "cron",
        hour=6,
        minute=0,
        id="daily_scrape",
        replace_existing=True,
    )
    scheduler.start()
    print(f"Scheduler started. Daily scrape at 06:00 UTC. {len(FOCUSED_SOURCES)} focused sources configured.")
