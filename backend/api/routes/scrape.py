from fastapi import APIRouter, BackgroundTasks
from scraper.scheduler import run_scrape_job_sync

router = APIRouter(prefix="/api/scrape", tags=["scrape"])


@router.post("/trigger")
async def trigger_scrape(background_tasks: BackgroundTasks):
    background_tasks.add_task(run_scrape_job_sync)
    return {"status": "started", "message": "Scrape job running in background"}


@router.get("/status")
async def scrape_status():
    return {"status": "idle"}
