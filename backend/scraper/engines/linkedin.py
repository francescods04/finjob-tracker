"""LinkedIn Jobs scraper engine.
Note: LinkedIn is aggressive against bots. Use with care.
"""

from scraper.scrapygraph import scrape_jobs

LINKEDIN_SOURCES = [
    {
        "name": "linkedin_finance_internships",
        "company": "LinkedIn",
        "url": "https://www.linkedin.com/jobs/search?keywords=finance%20internship&location=European%20Union&f_E=2&f_JT=I",
    },
    {
        "name": "linkedin_finance_london",
        "company": "LinkedIn",
        "url": "https://www.linkedin.com/jobs/search?keywords=finance%20internship&location=London%2C%20England%2C%20United%20Kingdom&f_E=2&f_JT=I",
    },
]


async def scrape_linkedin(source: dict) -> list[dict]:
    return await scrape_jobs(source["url"], source["name"])


async def scrape_all_linkedin() -> list[dict]:
    all_jobs = []
    for source in LINKEDIN_SOURCES:
        try:
            jobs = await scrape_linkedin(source)
            all_jobs.extend(jobs)
        except Exception as e:
            print(f"Error scraping {source['name']}: {e}")
    return all_jobs
