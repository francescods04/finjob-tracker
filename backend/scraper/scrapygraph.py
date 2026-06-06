"""Two-step scraper: find listing pages → extract individual job cards."""

import asyncio
from playwright.async_api import async_playwright
from ai.deepseek_client import get_client

_semaphore = asyncio.Semaphore(3)

CLASSIFY_LINKS_PROMPT = """Analyze these links from a careers page. Your task: identify ONLY internship, summer analyst, off-cycle, placement, graduate programme, and apprenticeship positions for students/early careers.

CRITICAL RULES:
- ONLY include roles with keywords like: intern, internship, summer analyst, off-cycle, placement, graduate programme, graduate program, apprenticeship, ausbildung, student, campus, early careers, trainee, stage, praktikum, alternance
- EXCLUDE all senior roles: Manager, Director, VP, Head of, Lead, Senior, Associate (unless preceded by "Summer"), Analyst (unless preceded by "Summer"), experienced, professional
- EXCLUDE navigation links, homepage, about, legal, diversity pages
- For each job, extract the location if visible in the title or URL

Return JSON:
{"internships": [{"index": 0, "title": "...", "location": "..."}],
 "listing_pages": [{"index": 1, "title": "...", "type": "internship|graduate|apprentice"}],
 "skip": [2, 3]}

If unsure whether a role is entry-level or senior, SKIP it (put in skip list).

Links:
{links}

Return ONLY valid JSON."""


async def extract_links(page) -> list[dict]:
    """Extract all career-related <a> tags from a page."""
    links = await page.evaluate("""() => {
        const anchors = document.querySelectorAll('a[href]');
        const results = [];
        const seen = new Set();
        for (const a of anchors) {
            const href = a.href.toLowerCase();
            const text = a.textContent.trim();
            if (!text || text.length < 4) continue;
            if (seen.has(href)) continue;
            // Only career/job related
            if (!href.includes('job') && !href.includes('career') &&
                !href.includes('intern') && !href.includes('graduate') &&
                !href.includes('summer') && !href.includes('role') &&
                !href.includes('campus') && !href.includes('requisition') &&
                !href.includes('apprentice') && !href.includes('placement') &&
                !href.includes('schueler') && !href.includes('student') &&
                !href.includes('ausbildung')) continue;
            seen.add(href);
            results.push({url: a.href, title: text});
        }
        return results.slice(0, 80);
    }""")
    return links


async def extract_job_cards(page) -> list[dict]:
    """Extract individual job cards from a search/listing page."""
    cards = await page.evaluate("""() => {
        const results = [];
        const seen = new Set();
        // Look for all <a> tags that have job-related attributes
        const anchors = document.querySelectorAll('a[href]');
        for (const a of anchors) {
            const href = a.href;
            const text = a.textContent.trim();
            if (!text || text.length < 10) continue;
            if (seen.has(href)) continue;
            // Check if this looks like an individual job posting
            const hasJobId = /jobid|reqid|requisition|posting|job_id|req_id/i.test(href);
            const hasJobPath = /\\/job\\/|\\/role\\/|\\/position\\/|\\/vacancy\\/|\\/requisition\\/|JobDetails/i.test(href);
            if (!hasJobId && !hasJobPath) continue;
            seen.add(href);
            results.push({url: href, title: text});
        }
        // Also check for structured job card elements
        if (results.length === 0) {
            const cards = document.querySelectorAll('[class*="job-card"], [class*="JobCard"], [class*="job-listing"], [class*="job-posting"], [class*="requisition-card"], [data-job-id], [data-req-id], [data-posting-id]');
            for (const card of cards) {
                const link = card.querySelector('a[href]');
                const title = card.querySelector('[class*="title"], h2, h3, h4, a');
                if (link && title && !seen.has(link.href)) {
                    const t = title.textContent.trim();
                    if (t.length >= 5) {
                        seen.add(link.href);
                        results.push({url: link.href, title: t});
                    }
                }
            }
        }
        return results.slice(0, 50);
    }""")
    return cards


def prefilter_internship(title: str, url: str) -> bool:
    """Quick keyword check: is this likely an internship/early-careers role?"""
    t = title.lower()
    url_l = url.lower()
    # Must be a meaningful title (not just a nav label)
    words = t.split()
    if len(words) < 2:
        return False
    # Must NOT be a generic nav link
    if t in ("interns", "internship", "internships", "graduate", "graduates",
             "students", "careers", "apply", "search", "jobs", "early careers"):
        return False
    intern_kw = [
        "intern", "internship", "summer analyst", "off-cycle", "off cycle",
        "placement", "graduate programme", "graduate program", "graduate talent",
        "apprenticeship", "ausbildung", "campus", "early career", "early careers",
        "trainee", "praktikum", "alternance", "school leaver",
        "summer intern", "seasonal", "emerging talent", "working student",
    ]
    senior_kw = [
        "manager", "director", "vp ", "vice president", "head of", "lead ",
        "senior", "principal", "chief ", "avp ", "associate director",
        "executive director", "managing director", "experienced",
        "relationship manager", "country risk",
    ]
    # Internship keyword MUST be in the title (not just URL)
    has_intern_kw = any(ik in t for ik in intern_kw)
    if not has_intern_kw:
        return False
    # Check for senior keywords in title
    has_senior_kw = any(sk in t for sk in senior_kw)
    if has_senior_kw:
        return False
    return True


async def classify_links(links: list[dict]) -> tuple[dict, list[dict]]:
    """Ask AI to classify links as direct jobs or listing pages.
    Returns (classification_dict, filtered_links)."""
    if not links:
        return {"internships": [], "listing_pages": [], "skip": []}, []

    # Pre-filter: only send links that look like internships
    filtered = [l for l in links if prefilter_internship(l["title"], l["url"])]
    if not filtered:
        return {"internships": [], "listing_pages": [], "skip": []}, []

    items = "\n".join(f"{i}: [{l['title'][:80]}] {l['url'][:100]}" for i, l in enumerate(filtered[:60]))

    try:
        response = get_client().chat.completions.create(
            model="deepseek-chat",
            messages=[
                {"role": "system", "content": "You classify career page links. Return ONLY valid JSON."},
                {"role": "user", "content": CLASSIFY_LINKS_PROMPT.replace("{links}", items)},
            ],
            temperature=0,
            response_format={"type": "json_object"},
            max_tokens=2048,
        )
        import json
        result = json.loads(response.choices[0].message.content)
        return result, filtered
    except Exception:
        return {"internships": [], "listing_pages": [], "skip": []}, filtered


async def scrape_jobs(url: str, source_name: str) -> list[dict]:
    jobs = []

    async with _semaphore:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=["--disable-blink-features=AutomationControlled", "--no-sandbox"],
            )
            context = await browser.new_context(
                user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
                viewport={"width": 1920, "height": 1080},
            )

            # STEP 1: Load main careers page and classify links
            page = await context.new_page()
            try:
                await page.goto(url, wait_until="domcontentloaded", timeout=20000)
                await page.wait_for_timeout(3000)
            except Exception:
                await browser.close()
                return []

            links = await extract_links(page)
            if not links:
                await browser.close()
                return []

            classified, filtered_links = await classify_links(links)

            # Collect direct internships (indices refer to filtered_links)
            for item in classified.get("internships", []):
                idx = item.get("index", -1)
                if 0 <= idx < len(filtered_links):
                    link = filtered_links[idx]
                    jobs.append({
                        "title": item.get("title", link["title"]),
                        "url": link["url"],
                        "company": "",
                        "location": item.get("location"),
                        "source_site": source_name,
                        "internship": True,
                    })

            # STEP 2: Follow listing pages (from original links list)
            for item in classified.get("listing_pages", [])[:3]:
                idx = item.get("index", -1)
                if 0 > idx or idx >= len(links):
                    continue
                listing_url = links[idx]["url"]
                # Only follow if URL is different from original and looks like listing
                if listing_url == url:
                    continue
                try:
                    await page.goto(listing_url, wait_until="domcontentloaded", timeout=15000)
                    await page.wait_for_timeout(2500)
                except Exception:
                    continue

                cards = await extract_job_cards(page)
                for card in cards:
                    if not prefilter_internship(card["title"], card["url"]):
                        continue
                    jobs.append({
                        "title": card["title"],
                        "url": card["url"],
                        "company": "",
                        "location": None,
                        "source_site": source_name,
                        "internship": True,
                    })

            await browser.close()

    # Deduplicate by URL
    seen = set()
    unique = []
    for job in jobs:
        u = job["url"]
        if u not in seen:
            seen.add(u)
            unique.append(job)
    return unique
