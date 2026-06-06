"""Job detail enhancer: visits individual job pages to extract rich info."""

import asyncio
from playwright.async_api import async_playwright
from ai.deepseek_client import get_client

_semaphore = asyncio.Semaphore(2)

EXTRACT_DETAIL_PROMPT = """Extract detailed job information from this HTML content. Return ONLY the facts found in the page.

Return JSON:
{
  "full_description": "clean text of the job description (max 500 chars, or null if not found)",
  "requirements": ["requirement 1", "requirement 2"],
  "salary": "salary range if mentioned (e.g. £40k-50k), or null",
  "closing_date": "ISO date if mentioned, or null",
  "duration": "e.g. 10 weeks, 6 months, or null",
  "start_date": "e.g. June 2027, or null",
  "qualifications": ["degree required", "graduation year"],
  "benefits": ["benefit 1"],
  "application_process": "e.g. Online Assessment > Video Interview > AC, or null"
}

Be concise. If info is not on the page, use null/empty arrays. Return ONLY valid JSON.""" 


async def extract_job_detail(url: str) -> dict:
    """Visit a single job page and extract full details."""
    if not url or "example" in url:
        return {}

    async with _semaphore:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            context = await browser.new_context(
                user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                viewport={"width": 1920, "height": 1080},
            )
            page = await context.new_page()
            html = ""

            try:
                await page.goto(url, wait_until="domcontentloaded", timeout=15000)
                await page.wait_for_timeout(2000)
                # Scroll to load lazy content
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight / 2)")
                await page.wait_for_timeout(1000)
                html = await page.content()
            except Exception:
                await browser.close()
                return {}

            await browser.close()

    if not html:
        return {}

    # Use DeepSeek to extract structured details
    try:
        response = get_client().chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You extract structured job details from web pages. Return ONLY valid JSON."},
                {"role": "user", "content": EXTRACT_DETAIL_PROMPT + f"\n\nHTML:\n{html[:12000]}"},
            ],
            temperature=0,
            response_format={"type": "json_object"},
            max_tokens=2048,
        )
        import json
        return json.loads(response.choices[0].message.content)
    except Exception:
        return {}


async def enhance_jobs(jobs: list[dict], max_enhance: int = 30) -> list[dict]:
    """Enhance a list of jobs with detailed information."""
    enhanced = []

    for i, job in enumerate(jobs[:max_enhance]):
        url = job.get("url", "")
        if not url or len(url) < 20:
            enhanced.append(job)
            continue

        detail = await extract_job_detail(url)
        if detail:
            job["description"] = detail.get("full_description") or job.get("description")
            job["requirements"] = detail.get("requirements") or job.get("requirements") or []
            if detail.get("salary"):
                job["salary_range"] = detail["salary"]
            job["raw_data"] = detail
            print(f"  [{i+1}/{min(len(jobs), max_enhance)}] Enhanced: {job.get('title','?')[:60]}")
        else:
            print(f"  [{i+1}/{min(len(jobs), max_enhance)}] Skipped: {job.get('title','?')[:40]} (no details)")

        enhanced.append(job)

    return enhanced
