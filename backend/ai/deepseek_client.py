import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY", "")
DEEPSEEK_BASE_URL = "https://api.deepseek.com"

_client = None


def get_client() -> OpenAI:
    global _client
    if _client is None:
        _client = OpenAI(api_key=DEEPSEEK_API_KEY, base_url=DEEPSEEK_BASE_URL)
    return _client

DEFAULT_MODEL = "deepseek-chat"

EXTRACT_JOBS_SYSTEM_PROMPT = """You are a precise data extraction tool. Given HTML content from a company's careers page, extract ONLY real job listings that are EXPLICITLY mentioned in the HTML.

RULES:
1. ONLY extract jobs that actually appear in the HTML text. Do NOT invent, guess, or extrapolate.
2. For the URL field: ONLY use the exact href/URL found in the HTML. If no URL is found, omit that job entirely.
3. For the location: ONLY use location text found in the HTML. Do not guess.
4. For the company: ONLY use the company name that appears on the page.
5. If the page has NO clear internship/graduate job listings with URLs, return an empty list [].
6. Never use placeholder domains like example.com, company.com, etc.
7. If you're unsure whether a job is real, DON'T include it.

For each real job found, return:
- title: exact job title from the page
- company: company name from the page
- location: city/country from the page (or null if not found)
- description: text from the actual listing (max 300 chars, or null)
- url: the EXACT href from the HTML (required - skip job if missing)
- salary: salary from the page (or null)
- requirements: list from the page (or empty list)
- posted_date: date from the page in ISO format (or null)

Return ONLY a JSON array: []"""


def extract_jobs_from_html(html_content: str, source_name: str) -> list[dict]:
    response = get_client().chat.completions.create(
        model=DEFAULT_MODEL,
        messages=[
            {"role": "system", "content": EXTRACT_JOBS_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"Source: {source_name}\n\nHTML content:\n{html_content[:50000]}",
            },
        ],
        temperature=0,
        response_format={"type": "json_object"},
        max_tokens=4096,
    )
    content = response.choices[0].message.content
    try:
        result = json.loads(content)
    except json.JSONDecodeError:
        import re
        match = re.search(r"\[.*\]", content, re.DOTALL)
        if match:
            try:
                result = json.loads(match.group())
            except json.JSONDecodeError:
                return []
        else:
            return []
    if isinstance(result, dict) and "jobs" in result:
        return result["jobs"]
    if isinstance(result, list):
        return result
    return []


def analyze_cv_fit(cv_text: str, job_description: str) -> dict:
    response = get_client().chat.completions.create(
        model=DEFAULT_MODEL,
        messages=[
            {
                "role": "system",
                "content": """You are an expert CV analyzer for finance jobs. Given a CV and a job description, return a JSON object with:
- fit_score: 0-100 percentage
- technical_skills_match: 0-100
- soft_skills_match: 0-100
- experience_match: 0-100
- education_match: 0-100
- missing_skills: list of skills the candidate lacks
- cv_improvements: list of suggestions to improve the CV for this role
- matched_keywords: list of job keywords found in CV
- missing_keywords: list of job keywords NOT found in CV""",
            },
            {
                "role": "user",
                "content": f"CV:\n{cv_text[:8000]}\n\nJob Description:\n{job_description[:4000]}",
            },
        ],
        temperature=0,
        response_format={"type": "json_object"},
        max_tokens=2048,
    )
    return json.loads(response.choices[0].message.content)


def compare_job_descriptions(old_desc: str, new_desc: str) -> dict:
    response = get_client().chat.completions.create(
        model=DEFAULT_MODEL,
        messages=[
            {
                "role": "system",
                "content": """Compare two job descriptions and identify changes. Return a JSON object with:
- has_changes: boolean
- changes: list of strings describing each change
- fields_changed: list of field names that changed (e.g. "requirements", "deadline", "salary")
- is_still_active: boolean""",
            },
            {
                "role": "user",
                "content": f"Old description:\n{old_desc[:4000]}\n\nNew description:\n{new_desc[:4000]}",
            },
        ],
        temperature=0,
        response_format={"type": "json_object"},
        max_tokens=1024,
    )
    return json.loads(response.choices[0].message.content)
