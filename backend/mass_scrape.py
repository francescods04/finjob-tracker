"""Mass scraper: all working sources with rate limiting, dedup, and DB seeding."""

import asyncio
import json
import httpx
import os
from datetime import datetime

os.environ["DATABASE_URL"] = "postgresql+asyncpg://finjob:finjob_secret@localhost:5432/finjob_tracker"

from db import async_session
from db.models import JobListing
from sqlalchemy import delete, select, func
from scraper.scrapygraph import scrape_jobs, prefilter_internship
from scraper.job_enhancer import enhance_jobs
from dotenv import load_dotenv

load_dotenv()


async def scrape_efc_all_cities() -> list[dict]:
    """Scrape eFinancialCareers across 8 cities with delays."""
    cities = ["London", "Paris", "Frankfurt am Main", "Milan", "Amsterdam", "Zürich", "Madrid", "Dublin"]
    all_jobs = []

    for city in cities:
        try:
            url = f"https://www.efinancialcareers.com/jobs/internship/graduate/{city.replace(' ', '-')}"
            jobs = await scrape_jobs(url, f"efc_{city.lower().replace(' ', '_')}")
            for j in jobs:
                j["_company"] = "eFinancialCareers"
                j["_location"] = city
            all_jobs.extend(jobs)
            print(f"  eFC {city:20s}: {len(jobs):3d} jobs")
            await asyncio.sleep(3)
        except Exception as e:
            print(f"  eFC {city:20s}: ERR {str(e)[:50]}")

    return all_jobs


async def scrape_gs_campus() -> list[dict]:
    """Goldman Sachs campus - all EU cities."""
    urls = [
        "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Birmingham|Paris|Frankfurt|Milan|Amsterdam|Zurich|Madrid|Dublin|Warsaw|Stockholm&page=1&sort=POSTED_DATE",
        "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Paris|Frankfurt|Milan|Amsterdam|Zurich|Madrid&page=2&sort=POSTED_DATE",
    ]
    jobs = []
    for url in urls:
        try:
            batch = await scrape_jobs(url, "goldman_sachs")
            for j in batch:
                j["_company"] = "Goldman Sachs"
            jobs.extend(batch)
            print(f"  Goldman Sachs (page): {len(batch):3d} jobs")
        except Exception as e:
            print(f"  Goldman Sachs: ERR {str(e)[:50]}")
    return jobs


async def scrape_ubs() -> list[dict]:
    """UBS internship portal."""
    try:
        jobs = await scrape_jobs(
            "https://jobs.ubs.com/TGnewUI/Search/home/HomeWithPreLoad?PageType=searchResults&partnerid=25008&siteid=5131&keywords=internship",
            "ubs",
        )
        for j in jobs:
            j["_company"] = "UBS"
        print(f"  UBS: {len(jobs):3d} jobs")
        return jobs
    except Exception as e:
        print(f"  UBS: ERR {str(e)[:50]}")
        return []


async def scrape_bofa_api() -> list[dict]:
    """Bank of America via direct API."""
    jobs = []
    eu_locations = [
        "london", "paris", "frankfurt", "dublin", "madrid", "milan",
        "amsterdam", "zurich", "europe", "emea", "united kingdom",
        "germany", "france", "italy", "spain", "netherlands", "switzerland",
        "ireland", "bromley", "chester",
    ]
    try:
        async with httpx.AsyncClient(timeout=15, verify=False) as client:
            resp = await client.get(
                "https://careers.bankofamerica.com/services/jobssearchservlet?start=0&rows=100&search=getAllJobs",
                headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"},
            )
            data = resp.json()
            job_list = data.get("jobsList") or []

            for j in job_list:
                title = (j.get("title") or "").lower()
                city = (j.get("city") or "").lower()
                state = (j.get("state") or "").lower()
                city_state = f"{city} {state}"

                # Filter: must have internship keyword and EU location
                if not prefilter_internship(j.get("title") or "", j.get("url") or ""):
                    continue
                if not any(loc in city_state for loc in eu_locations):
                    continue

                jobs.append({
                    "title": j.get("title", ""),
                    "url": j.get("url", ""),
                    "company": "Bank of America",
                    "location": f"{j.get('city', '')}, {j.get('state', '')}",
                    "source_site": "bofa_api",
                    "internship": True,
                    "_company": "Bank of America",
                })

        print(f"  BofA API: {len(jobs):3d} EU internships")
    except Exception as e:
        print(f"  BofA API: ERR {str(e)[:50]}")
    return jobs


async def scrape_jpm_api() -> list[dict]:
    """J.P. Morgan via Oracle HCM API."""
    jobs = []
    try:
        # Simpler query - search for "intern" keyword
        url = (
            "https://jpmc.fa.oraclecloud.com/hcmRestApi/resources/latest/recruitingCEJobRequisitions?"
            "onlyData=true&finder=findReqs;siteNumber=CX_1001,"
            "searchTerm=internship,limit=50"
        )
        async with httpx.AsyncClient(timeout=15, verify=False) as client:
            resp = await client.get(url, headers={"User-Agent": "Mozilla/5.0", "Accept": "application/json"})
            if resp.status_code != 200:
                print(f"  JPM API: HTTP {resp.status_code}")
                return []

            data = resp.json()
            items = data.get("items", [])

            for item in items:
                title = item.get("Title") or item.get("PostingTitle") or ""
                city = item.get("PrimaryLocation") or item.get("Location") or ""
                url_job = item.get("PostingURL") or item.get("ExternalUrl") or ""

                if not prefilter_internship(title, url_job):
                    continue

                jobs.append({
                    "title": title,
                    "url": url_job or f"https://jpmorgan.com/careers",
                    "company": "J.P. Morgan",
                    "location": city,
                    "source_site": "jpm_api",
                    "internship": True,
                    "_company": "J.P. Morgan",
                })

        print(f"  JPM API: {len(jobs):3d} internships")
    except Exception as e:
        print(f"  JPM API: ERR {str(e)[:50]}")
    return jobs


async def scrape_indeed() -> list[dict]:
    """Indeed - search for finance internships in Europe."""
    jobs = []
    queries = [
        "https://uk.indeed.com/jobs?q=finance+internship&l=London",
        "https://fr.indeed.com/jobs?q=finance+internship&l=Paris",
        "https://de.indeed.com/jobs?q=finance+internship&l=Frankfurt",
    ]
    for url in queries:
        try:
            batch = await scrape_jobs(url, "indeed")
            for j in batch:
                j["_company"] = "Indeed"
            jobs.extend(batch)
            print(f"  Indeed: {len(batch):3d} jobs from {url[8:30]}...")
            await asyncio.sleep(3)
        except Exception as e:
            print(f"  Indeed: ERR {str(e)[:50]}")
    return jobs


async def main():
    print("=== MASS SCRAPE ===\n")

    # Clear DB
    async with async_session() as s:
        await s.execute(delete(JobListing))
        await s.commit()
    print("DB cleared\n")

    # Run all scrapers
    all_jobs = []

    print("--- eFinancialCareers ---")
    efc = await scrape_efc_all_cities()
    all_jobs.extend(efc)

    print("\n--- Goldman Sachs ---")
    gs = await scrape_gs_campus()
    all_jobs.extend(gs)

    print("\n--- UBS ---")
    ubs = await scrape_ubs()
    all_jobs.extend(ubs)

    print("\n--- Bank of America API ---")
    bofa = await scrape_bofa_api()
    all_jobs.extend(bofa)

    print("\n--- J.P. Morgan API ---")
    jpm = await scrape_jpm_api()
    all_jobs.extend(jpm)

    print("\n--- Indeed ---")
    indeed = await scrape_indeed()
    all_jobs.extend(indeed)

    # Deduplicate by URL
    seen = set()
    unique = []
    for j in all_jobs:
        u = j.get("url", "")
        if u and u not in seen and len(u) > 20 and "example" not in u:
            seen.add(u)
            unique.append(j)

    print(f"\n=== TOTAL: {len(all_jobs)} raw, {len(unique)} unique ===\n")

    # Show per-company breakdown
    companies = {}
    for j in unique:
        c = j.get("_company", j.get("company", "Unknown"))
        companies[c] = companies.get(c, 0) + 1
    for c, count in sorted(companies.items(), key=lambda x: -x[1]):
        print(f"  {c:30s} {count:3d}")

    # Enhance ALL jobs (or top 100 for speed)
    print(f"\n--- Enhancing {min(len(unique), 100)} jobs ---")
    enhanced = await enhance_jobs(unique, max_enhance=100)
    print(f"Enhanced: {len(enhanced)}")

    # Seed DB
    saved = 0
    async with async_session() as s:
        for job in enhanced:
            url = job.get("url", "")
            title = job.get("title", "")
            if not url or len(title) < 5:
                continue
            j = JobListing(
                title=title[:512],
                company=job.get("_company", job.get("company", "Unknown")),
                location=job.get("location"),
                url=url,
                source_site=job.get("source_site", job.get("_source", "")),
                description=job.get("description"),
                requirements=job.get("requirements") or [],
                salary_range=job.get("salary_range") or job.get("salary"),
                internship=True,
                is_active=True,
                raw_data=job.get("raw_data"),
            )
            s.add(j)
            saved += 1
        await s.commit()

    # Final summary
    async with async_session() as s:
        total = await s.execute(select(func.count()).select_from(JobListing))
        by_comp = await s.execute(
            select(JobListing.company, func.count())
            .group_by(JobListing.company)
            .order_by(func.count().desc())
        )
        print(f"\n=== SEEDED: {saved} jobs in DB ===\n")
        for company, count in by_comp:
            r2 = await s.execute(
                select(func.count())
                .select_from(JobListing)
                .where(JobListing.company == company, JobListing.description.isnot(None))
            )
            print(f"  {company:30s} {count:3d}  (with desc: {r2.scalar()})")

    print(f"\nDone! {saved} jobs with rich detail.")
    print(f"Restart backend: lsof -ti:8000 | xargs kill -9 && cd backend && DATABASE_URL='...' uvicorn api.main:app &")


if __name__ == "__main__":
    asyncio.run(main())
