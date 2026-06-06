"""Bank career pages engine. Handles all direct bank career portals."""

from scraper.scrapygraph import scrape_jobs

BANK_SOURCES: list[dict] = [
    {
        "name": "goldman_sachs",
        "company": "Goldman Sachs",
        "url": "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Birmingham|Paris|Frankfurt|Milan|Amsterdam|Zurich&page=1&search=2027&sort=POSTED_DATE",
    },
    {
        "name": "jpmorgan",
        "company": "J.P. Morgan",
        "url": "https://jpmc.fa.oraclecloud.com/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList.secondaryLocations,flexFieldsFacet.values&finder=findReqs;siteNumber=CX_1001,facetsList=LOCATIONS%3BWORK_LOCATIONS%3BWORKPLACE_TYPES%3BTRAVEL_WORK_TYPES%3BCATEGORIES%3BGRADUATE_JOB_TYPES%3BGRADUATE_CATEGORIES%3BGRADUATE_ROLES%3B,searchTerm%3Dinternship%20emea,limit=25,locationLevelList=3-4-5-6-7-8-9",
    },
    {
        "name": "morgan_stanley",
        "company": "Morgan Stanley",
        "url": "https://www.morganstanley.com/careers/career-opportunities-search?region=emea&search=internship",
    },
    {
        "name": "bnp_paribas",
        "company": "BNP Paribas",
        "url": "https://group.bnpparibas/en/careers/our-job-offers?search=internship&country=United%20Kingdom&country=France&country=Germany&country=Italy&country=Netherlands",
    },
    {
        "name": "deutsche_bank",
        "company": "Deutsche Bank",
        "url": "https://careers.db.com/students-graduates/search-opportunities?keyword=internship",
    },
    {
        "name": "ubs",
        "company": "UBS",
        "url": "https://jobs.ubs.com/TGnewUI/Search/home/HomeWithPreLoad?PageType=searchResults&partnerid=25008&siteid=5131&keywords=internship#new_tab",
    },
    {
        "name": "barclays",
        "company": "Barclays",
        "url": "https://search.jobs.barclays/search?q=internship&location=Europe",
    },
    {
        "name": "hsbc",
        "company": "HSBC",
        "url": "https://mycareer.hsbc.com/en_GB/external/SearchResults?search=internship",
    },
    {
        "name": "societe_generale",
        "company": "Societe Generale",
        "url": "https://careers.societegenerale.com/en/job-offers?search=internship&location=Europe",
    },
    {
        "name": "unicredit",
        "company": "UniCredit",
        "url": "https://careers.unicreditgroup.eu/search/?search=internship",
    },
]


async def scrape_bank_careers(source: dict) -> list[dict]:
    return await scrape_jobs(source["url"], source["name"])


async def scrape_all_banks() -> list[dict]:
    all_jobs = []
    for source in BANK_SOURCES:
        try:
            jobs = await scrape_bank_careers(source)
            all_jobs.extend(jobs)
        except Exception as e:
            print(f"Error scraping {source['name']}: {e}")
    return all_jobs
