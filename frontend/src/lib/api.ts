const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Job {
  id: number;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source_site: string;
  posted_date: string | null;
  scraped_at: string;
  is_active: boolean;
  requirements: string[];
  salary_range: string | null;
  internship: boolean;
  duration?: string;
  start_date?: string;
  closing_date?: string;
  qualifications?: string[];
  benefits?: string[];
  application_process?: string;
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export async function fetchJobs(params: {
  page?: number;
  limit?: number;
  location?: string;
  company?: string;
  keyword?: string;
  internship_only?: boolean;
}): Promise<JobsResponse> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.location) searchParams.set("location", params.location);
  if (params.company) searchParams.set("company", params.company);
  if (params.keyword) searchParams.set("keyword", params.keyword);
  if (params.internship_only !== undefined)
    searchParams.set("internship_only", String(params.internship_only));

  const res = await fetch(`${API_URL}/api/jobs?${searchParams}`);
  if (!res.ok) throw new Error("Failed to fetch jobs");
  return res.json();
}

export async function fetchJob(id: number): Promise<Job> {
  const res = await fetch(`${API_URL}/api/jobs/${id}`);
  if (!res.ok) throw new Error("Failed to fetch job");
  return res.json();
}

export async function triggerScrape(): Promise<{ status: string }> {
  const res = await fetch(`${API_URL}/api/scrape/trigger`, { method: "POST" });
  return res.json();
}
