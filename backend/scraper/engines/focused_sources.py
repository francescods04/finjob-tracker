"""Targeted scraper sources - only direct internship/graduate search URLs."""

FOCUSED_SOURCES: list[dict] = [
    # BULGE BRACKET BANKS - career portals with internship search
    {
        "name": "goldman_sachs_campus",
        "company": "Goldman Sachs",
        "url": "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Birmingham|Paris|Frankfurt|Milan|Amsterdam|Zurich|Madrid&page=1&search=2027&sort=POSTED_DATE",
        "category": "Bulge bracket bank",
    },
    {
        "name": "jpmorgan_internships",
        "company": "J.P. Morgan",
        "url": "https://jpmc.fa.oraclecloud.com/hcmRestApi/resources/latest/recruitingCEJobRequisitions?onlyData=true&expand=requisitionList.secondaryLocations,flexFieldsFacet.values&finder=findReqs;siteNumber=CX_1001,facetsList=LOCATIONS%3BWORK_LOCATIONS%3BWORKPLACE_TYPES%3BTRAVEL_WORK_TYPES%3BCATEGORIES%3BGRADUATE_JOB_TYPES%3BGRADUATE_CATEGORIES%3BGRADUATE_ROLES%3B,searchTerm%3Dinternship%20summer%202027%20emea,limit=25,locationLevelList=3-4-5-6-7-8-9",
        "category": "Bulge bracket bank",
    },
    {
        "name": "morgan_stanley_internships",
        "company": "Morgan Stanley",
        "url": "https://www.morganstanley.com/careers/career-opportunities-search?region=emea&search=summer+internship",
        "category": "Bulge bracket bank",
    },
    {
        "name": "deutsche_bank_internships",
        "company": "Deutsche Bank",
        "url": "https://careers.db.com/students-graduates/search-opportunities?keyword=internship",
        "category": "Bulge bracket bank",
    },
    {
        "name": "hsbc_internships",
        "company": "HSBC",
        "url": "https://www.hsbc.com/careers/students-and-graduates",
        "category": "Bulge bracket bank",
    },
    {
        "name": "barclays_internships",
        "company": "Barclays",
        "url": "https://search.jobs.barclays/search?q=summer+internship&location=Europe",
        "category": "Bulge bracket bank",
    },
    {
        "name": "bnp_paribas_internships",
        "company": "BNP Paribas",
        "url": "https://group.bnpparibas/en/careers/our-job-offers?search=internship&country=United%20Kingdom&country=France&country=Germany&country=Italy&country=Netherlands",
        "category": "Bulge bracket bank",
    },
    {
        "name": "societe_generale_internships",
        "company": "Societe Generale",
        "url": "https://careers.societegenerale.com/en/job-offers?search=internship&location=Europe",
        "category": "Bulge bracket bank",
    },
    {
        "name": "ubs_internships",
        "company": "UBS",
        "url": "https://jobs.ubs.com/TGnewUI/Search/home/HomeWithPreLoad?PageType=searchResults&partnerid=25008&siteid=5131&keywords=internship",
        "category": "Bulge bracket bank",
    },
    {
        "name": "citi_internships",
        "company": "Citi",
        "url": "https://jobs.citi.com/search-jobs/internship/287/2/6252001-2635167-2921044-3017382-2988507/50x1/0/2/6252001/50x2/0/2/0",
        "category": "Bulge bracket bank",
    },
    {
        "name": "bank_of_america_campus",
        "company": "Bank of America",
        "url": "https://campus.bankofamerica.com/careers/search/?search=internship&location=EMEA",
        "category": "Bulge bracket bank",
    },
    {
        "name": "santander_internships",
        "company": "Santander",
        "url": "https://www.santander.com/en/careers/students-and-graduates",
        "category": "Bulge bracket bank",
    },
    {
        "name": "wells_fargo_internships",
        "company": "Wells Fargo",
        "url": "https://www.wellsfargojobs.com/en/jobs/?search=internship&location=EMEA",
        "category": "Bulge bracket bank",
    },

    # ELITE BOUTIQUE IBs
    {
        "name": "evercore_internships",
        "company": "Evercore",
        "url": "https://www.evercore.com/careers/",
        "category": "Elite boutique IB",
    },
    {
        "name": "lazard_internships",
        "company": "Lazard",
        "url": "https://www.lazard.com/careers/",
        "category": "Elite boutique IB",
    },
    {
        "name": "moelis_internships",
        "company": "Moelis & Co",
        "url": "https://www.moelis.com/careers/",
        "category": "Elite boutique IB",
    },
    {
        "name": "pjt_partners_internships",
        "company": "PJT Partners",
        "url": "https://www.pjtpartners.com/careers/",
        "category": "Elite boutique IB",
    },
    {
        "name": "centerview_internships",
        "company": "Centerview Partners",
        "url": "https://www.centerview.com/careers",
        "category": "Elite boutique IB",
    },
    {
        "name": "perella_weinberg_internships",
        "company": "Perella Weinberg Partners",
        "url": "https://www.pwpartners.com/careers/",
        "category": "Elite boutique IB",
    },

    # ASSET MANAGEMENT / PE
    {
        "name": "blackrock_internships",
        "company": "BlackRock",
        "url": "https://careers.blackrock.com/students-and-graduates/",
        "category": "Asset Management",
    },
    {
        "name": "blackstone_internships",
        "company": "Blackstone",
        "url": "https://www.blackstone.com/careers/",
        "category": "Private Equity",
    },
    {
        "name": "pimco_internships",
        "company": "PIMCO",
        "url": "https://www.pimco.com/en-us/careers/students/",
        "category": "Asset Management",
    },
    {
        "name": "schroders_internships",
        "company": "Schroders",
        "url": "https://www.schroders.com/en/careers/",
        "category": "Asset Management",
    },
    {
        "name": "fidelity_international_internships",
        "company": "Fidelity International",
        "url": "https://www.fidelityinternational.com/careers/",
        "category": "Asset Management",
    },

    # HEDGE FUNDS
    {
        "name": "point72_internships",
        "company": "Point72",
        "url": "https://www.point72.com/careers/",
        "category": "Hedge Fund",
    },
    {
        "name": "citadel_internships",
        "company": "Citadel",
        "url": "https://www.citadel.com/careers/",
        "category": "Hedge Fund",
    },

    # QUANT TRADING
    {
        "name": "jane_street_internships",
        "company": "Jane Street",
        "url": "https://www.janestreet.com/join-jane-street/apply/",
        "category": "Quant Trading",
    },
    {
        "name": "optiver_internships",
        "company": "Optiver",
        "url": "https://www.optiver.com/working-at-optiver/career-opportunities/",
        "category": "Quant Trading",
    },
    {
        "name": "imc_trading_internships",
        "company": "IMC Trading",
        "url": "https://www.imc.com/careers/",
        "category": "Quant Trading",
    },
    {
        "name": "susquehanna_internships",
        "company": "Susquehanna (SIG)",
        "url": "https://www.sig.com/careers/",
        "category": "Quant Trading",
    },
    {
        "name": "drw_internships",
        "company": "DRW",
        "url": "https://www.drw.com/careers",
        "category": "Prop Trading",
    },

    # CONSULTING
    {
        "name": "mckinsey_internships",
        "company": "McKinsey & Company",
        "url": "https://www.mckinsey.com/careers",
        "category": "MBB Consulting",
    },
    {
        "name": "bcg_internships",
        "company": "BCG",
        "url": "https://www.bcg.com/careers",
        "category": "MBB Consulting",
    },
    {
        "name": "bain_internships",
        "company": "Bain & Company",
        "url": "https://www.bain.com/careers/",
        "category": "MBB Consulting",
    },
    {
        "name": "oliver_wyman_internships",
        "company": "Oliver Wyman",
        "url": "https://www.oliverwyman.com/careers.html",
        "category": "Tier-2 Consulting",
    },

    # BIG 4
    {
        "name": "ey_internships",
        "company": "EY",
        "url": "https://www.ey.com/en_uk/careers/students",
        "category": "Big 4",
    },
    {
        "name": "deloitte_internships",
        "company": "Deloitte",
        "url": "https://www.deloitte.com/uk/en/careers/students.html",
        "category": "Big 4",
    },
    {
        "name": "pwc_internships",
        "company": "PwC",
        "url": "https://www.pwc.co.uk/careers/student-jobs.html",
        "category": "Big 4",
    },
    {
        "name": "kpmg_internships",
        "company": "KPMG",
        "url": "https://www.kpmgcareers.co.uk/students/",
        "category": "Big 4",
    },

    # ADDITIONAL BANKS / FINANCE
    {
        "name": "jefferies_internships",
        "company": "Jefferies",
        "url": "https://www.jefferies.com/careers/",
        "category": "Middle-market IB",
    },
    {
        "name": "nomura_internships",
        "company": "Nomura",
        "url": "https://www.nomura.com/careers/",
        "category": "Japanese bank",
    },
    {
        "name": "macquarie_internships",
        "company": "Macquarie Group",
        "url": "https://www.macquarie.com/careers/",
        "category": "Australian bank",
    },
    {
        "name": "rbc_internships",
        "company": "RBC Capital Markets",
        "url": "https://www.rbccm.com/careers/",
        "category": "Canadian bank",
    },
    {
        "name": "scotiabank_internships",
        "company": "Scotiabank",
        "url": "https://www.scotiabank.com/careers/",
        "category": "Canadian bank",
    },
    {
        "name": "mufg_internships",
        "company": "MUFG",
        "url": "https://www.mufgemea.com/careers/",
        "category": "Japanese bank",
    },
    {
        "name": "lloyds_internships",
        "company": "Lloyds Banking Group",
        "url": "https://www.lloydsbankinggroup.com/careers/graduates/",
        "category": "UK bank",
    },
    {
        "name": "standard_chartered_internships",
        "company": "Standard Chartered",
        "url": "https://www.sc.com/graduates/",
        "category": "UK/EM bank",
    },

    # EFINANCIAL CAREERS - per city, page 1-3
    *[
        {
            "name": f"efc_{city.lower().replace(' ', '_').replace('-', '_')}_p{page}",
            "company": "eFinancialCareers",
            "url": f"https://www.efinancialcareers.com/jobs/internship/graduate/{city.replace(' ', '-')}?page={page}",
            "category": "Job Board",
        }
        for city in [
            "London", "Paris", "Frankfurt am Main", "Milan",
            "Amsterdam", "Zürich", "Madrid", "Dublin",
        ]
        for page in [1, 2]
    ],
    # Goldman Sachs expanded (all European cities)
    {
        "name": "goldman_sachs_eu_all",
        "company": "Goldman Sachs",
        "url": "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Birmingham|Paris|Frankfurt|Milan|Amsterdam|Zurich|Madrid|Dublin|Warsaw|Stockholm&page=1&sort=POSTED_DATE",
        "category": "Bulge bracket bank",
    },
    {
        "name": "goldman_sachs_eu_p2",
        "company": "Goldman Sachs",
        "url": "https://higher.gs.com/campus?EXPERIENCE_LEVEL=Seasonal&LOCATION=London|Paris|Frankfurt|Milan|Amsterdam|Zurich|Madrid&page=2&sort=POSTED_DATE",
        "category": "Bulge bracket bank",
    },
]

print(f"Total focused sources: {len(FOCUSED_SOURCES)}")
