"""API Hunter: monitors Playwright network requests to find job listing API endpoints."""

import asyncio
import json
import httpx
from playwright.async_api import async_playwright


async def hunt_api_endpoint(url: str) -> list[dict]:
    """Load a career page, intercept XHR/fetch requests, find job listing APIs.
    Returns list of discovered API endpoints with sample data.
    """
    api_calls = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
            viewport={"width": 1920, "height": 1080},
        )
        page = await context.new_page()

        # Intercept network requests
        async def handle_request(request):
            url_lower = request.url.lower()
            # Look for job-related API calls
            job_patterns = [
                "job", "requisition", "career", "position", "vacancy",
                "internship", "graduate", "campus", "search", "listing",
                "hcmrestapi", "oraclecloud", "api/recruiting",
                "workday", "greenhouse", "smartrecruiters", "taleo",
                "icims", "successfactors", "lever", "ashby",
            ]
            if any(p in url_lower for p in job_patterns):
                if request.resource_type in ("xhr", "fetch", "document"):
                    api_calls.append({
                        "url": request.url,
                        "method": request.method,
                        "resource_type": request.resource_type,
                        "headers": dict(request.headers),
                    })

        page.on("request", handle_request)

        try:
            await page.goto(url, wait_until="domcontentloaded", timeout=20000)
            # Wait for API calls to complete
            await page.wait_for_timeout(5000)
            # Scroll to trigger lazy loading
            await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
            await page.wait_for_timeout(3000)
        except Exception:
            pass

        await browser.close()

    return api_calls


async def discover_company_apis(companies: list[dict]) -> dict:
    """For each company, discover their job API endpoints."""
    results = {}
    for c in companies:
        name = c["name"]
        url = c["url"]
        print(f"  Hunting {name}...")
        try:
            apis = await hunt_api_endpoint(url)
            results[name] = {
                "company": c["company"],
                "url": url,
                "api_endpoints": apis,
                "count": len(apis),
            }
            print(f"    Found {len(apis)} API endpoints")
            for api in apis:
                print(f"      {api['method']} {api['url'][:120]}")
        except Exception as e:
            print(f"    Error: {e}")
            results[name] = {"company": c["company"], "url": url, "api_endpoints": [], "count": 0, "error": str(e)}

    return results


async def test_api_endpoint(api_url: str) -> dict | None:
    """Test if an API endpoint returns job data."""
    try:
        async with httpx.AsyncClient(timeout=15, verify=False) as client:
            resp = await client.get(api_url, headers={
                "User-Agent": "Mozilla/5.0",
                "Accept": "application/json",
            })
            if resp.status_code == 200:
                try:
                    data = resp.json()
                    return {"url": api_url, "status": resp.status_code, "keys": list(data.keys())[:5] if isinstance(data, dict) else "list", "sample_count": len(data) if isinstance(data, list) else None}
                except Exception:
                    return {"url": api_url, "status": resp.status_code, "text_len": len(resp.text)}
            return {"url": api_url, "status": resp.status_code}
    except Exception as e:
        return {"url": api_url, "error": str(e)}


if __name__ == "__main__":
    # Test with a few companies
    async def main():
        from scraper.engines.focused_sources import FOCUSED_SOURCES

        # Target the JS-rendered companies
        targets = [
            s for s in FOCUSED_SOURCES[:13]  # First 13 are bulge bracket banks
        ]
        results = await discover_company_apis(targets)
        print(json.dumps(results, indent=2, default=str))

    asyncio.run(main())
