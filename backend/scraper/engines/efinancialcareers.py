"""eFinancialCareers scraper engine."""

from scraper.scrapygraph import scrape_jobs

EFINANCIAL_CAREERS_SOURCES = [
    {
        "name": "efinancialcareers_london",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/London",
    },
    {
        "name": "efinancialcareers_paris",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/Paris",
    },
    {
        "name": "efinancialcareers_frankfurt",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/Frankfurt-am-Main",
    },
    {
        "name": "efinancialcareers_milan",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/Milan",
    },
    {
        "name": "efinancialcareers_amsterdam",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/Amsterdam",
    },
    {
        "name": "efinancialcareers_zurich",
        "company": "eFinancialCareers",
        "url": "https://www.efinancialcareers.com/jobs/internship/graduate/Z%C3%BCrich",
    },
]


async def scrape_efinancialcareers(source: dict) -> list[dict]:
    return await scrape_jobs(source["url"], source["name"])


async def scrape_all_efinancialcareers() -> list[dict]:
    all_jobs = []
    for source in EFINANCIAL_CAREERS_SOURCES:
        try:
            jobs = await scrape_efinancialcareers(source)
            all_jobs.extend(jobs)
        except Exception as e:
            print(f"Error scraping {source['name']}: {e}")
    return all_jobs
