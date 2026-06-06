"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { Ticker } from "@/components/ticker";
import { fetchJobs, type JobsResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

const CITY_OPTIONS = [
  { code: "", name: "All desks" },
  { code: "London", name: "London" },
  { code: "Paris", name: "Paris" },
  { code: "Frankfurt", name: "Frankfurt" },
  { code: "Zürich", name: "Zürich" },
  { code: "Milan", name: "Milan" },
  { code: "Madrid", name: "Madrid" },
  { code: "Amsterdam", name: "Amsterdam" },
];

const SORTS = [
  { id: "recent", label: "Most Recent" },
  { id: "alpha", label: "A → Z" },
  { id: "salary", label: "Comp. High → Low" },
] as const;

type SortId = (typeof SORTS)[number]["id"];

function isNew(scrapedAt: string) {
  return (Date.now() - new Date(scrapedAt).getTime()) / (1000 * 60 * 60) < 24;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / (1000 * 60 * 60));
  if (h < 1) return "JUST NOW";
  if (h < 24) return `${h}H AGO`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}D AGO`;
  return `${Math.floor(d / 7)}W AGO`;
}

function compValue(s: string | null) {
  if (!s) return -1;
  // crude numeric extraction
  const m = s.match(/([\d.,]+)/);
  if (!m) return -1;
  return parseFloat(m[1].replace(/,/g, ""));
}

function cityCode(loc: string) {
  if (!loc) return "—";
  const m = loc.match(/\b(LON|PAR|FRA|ZUR|MIL|MAD|AMS|DUB)\b/i);
  if (m) return m[1].toUpperCase();
  return loc.slice(0, 3).toUpperCase();
}

export default function JobsPage() {
  const [data, setData] = useState<JobsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    page: 1,
    location: "",
    company: "",
    keyword: "",
    internship_only: true,
  });
  const [sort, setSort] = useState<SortId>("recent");

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });
    fetchJobs(filters)
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled)
          setData({ jobs: [], total: 0, page: 1, limit: 20, pages: 0 });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const sorted = useMemo(() => {
    if (!data?.jobs) return [];
    const arr = [...data.jobs];
    if (sort === "alpha") arr.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "salary")
      arr.sort((a, b) => compValue(b.salary_range) - compValue(a.salary_range));
    if (sort === "recent")
      arr.sort(
        (a, b) =>
          new Date(b.scraped_at).getTime() - new Date(a.scraped_at).getTime()
      );
    return arr;
  }, [data, sort]);

  return (
    <div className="min-h-screen bg-background">
      <Nav active="/jobs" />
      <Ticker label="ORDER FLOW" speed="slow" />

      {/* MASTHEAD */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-[1400px] px-5 pb-8 pt-10">
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
            <span className="h-px w-8 bg-accent" />
            <span>The Order Book</span>
            <span className="text-border">/</span>
            <span>Open Internships</span>
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <h1 className="font-display text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em] text-foreground">
              <span className="italic text-accent">Open</span> positions,
              <br />
              sorted by bid.
            </h1>
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              {data ? (
                <>
                  <span className="text-foreground">
                    {String(data.total ?? 0).padStart(4, "0")}
                  </span>{" "}
                  deals on the tape
                </>
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>
      </section>

      {/* FILTERS BAR */}
      <section className="sticky top-[88px] z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-5 py-3">
          {/* Keyword */}
          <label className="flex h-9 items-center gap-2 border border-border bg-card px-3 font-mono text-[11px] uppercase tracking-[0.18em] focus-within:border-foreground">
            <span className="text-muted-foreground">/</span>
            <input
              type="text"
              placeholder="Search position, issuer…"
              value={filters.keyword}
              onChange={(e) =>
                setFilters({ ...filters, keyword: e.target.value, page: 1 })
              }
              className="w-56 bg-transparent text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </label>

          {/* City chips */}
          <div className="flex flex-wrap items-center gap-1">
            {CITY_OPTIONS.map((c) => {
              const active = filters.location === c.code;
              return (
                <button
                  key={c.code || "all"}
                  onClick={() =>
                    setFilters({ ...filters, location: c.code, page: 1 })
                  }
                  className={cn(
                    "h-9 border px-3 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                  )}
                >
                  {c.code ? (
                    <>
                      <span className="opacity-60">{c.code}</span>{" "}
                      <span className="hidden sm:inline">{c.name}</span>
                    </>
                  ) : (
                    c.name
                  )}
                </button>
              );
            })}
          </div>

          {/* Company */}
          <label className="flex h-9 items-center gap-2 border border-border bg-card px-3 font-mono text-[11px] uppercase tracking-[0.18em] focus-within:border-foreground">
            <span className="text-muted-foreground">@</span>
            <input
              type="text"
              placeholder="Issuer"
              value={filters.company}
              onChange={(e) =>
                setFilters({ ...filters, company: e.target.value, page: 1 })
              }
              className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </label>

          <div className="ml-auto flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              <span
                className={cn(
                  "flex h-4 w-7 items-center border border-border bg-card px-0.5 transition-colors",
                  filters.internship_only && "border-accent bg-accent/20"
                )}
              >
                <span
                  className={cn(
                    "h-3 w-3 bg-muted-foreground transition-transform",
                    filters.internship_only && "translate-x-3 bg-accent"
                  )}
                />
              </span>
              <input
                type="checkbox"
                className="sr-only"
                checked={filters.internship_only}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    internship_only: e.target.checked,
                    page: 1,
                  })
                }
              />
              Internships only
            </label>

            <div className="flex items-center gap-1 border border-border bg-card p-1">
              {SORTS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSort(s.id)}
                  className={cn(
                    "h-7 px-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors",
                    sort === s.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TABLE */}
      <section className="mx-auto max-w-[1400px] px-5 py-8">
        {loading ? (
          <div className="space-y-2">
            <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              <span className="pulse-dot mr-2 text-accent" />
              Pulling tape…
            </div>
            <div className="h-px w-full bg-border" />
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="grid h-14 grid-cols-12 items-center gap-4 border-b border-border/60"
              >
                <div className="col-span-1 h-2 w-6 animate-pulse bg-muted" />
                <div className="col-span-5 h-3 w-2/3 animate-pulse bg-muted" />
                <div className="col-span-2 h-2 w-1/2 animate-pulse bg-muted" />
                <div className="col-span-2 h-2 w-1/3 animate-pulse bg-muted" />
                <div className="col-span-2 h-2 w-1/2 animate-pulse bg-muted" />
              </div>
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="border border-border bg-card px-8 py-16 text-center">
            <p className="font-display text-3xl text-foreground">No deals on the tape.</p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              Try widening the filters · or scrape new listings
            </p>
          </div>
        ) : (
          <div className="overflow-hidden border border-border bg-card">
            <div className="hidden grid-cols-12 gap-4 border-b border-border bg-background px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground md:grid">
              <div className="col-span-1">№</div>
              <div className="col-span-5">Position · Issuer</div>
              <div className="col-span-2">Desk</div>
              <div className="col-span-2 text-right">Comp.</div>
              <div className="col-span-2 text-right">Posted</div>
            </div>
            <ul className="rise divide-y divide-border">
              {sorted.map((job, i) => (
                <li key={job.id}>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="group relative grid grid-cols-12 items-center gap-4 px-5 py-4 transition-colors hover:bg-background"
                  >
                    {/* Hover accent bar */}
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 bg-accent transition-transform group-hover:scale-y-100"
                    />
                    <div className="col-span-12 flex items-center gap-3 md:col-span-1">
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {isNew(job.scraped_at) && (
                        <span className="border border-bull/40 bg-bull/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-bull">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="col-span-12 md:col-span-5">
                      <div className="font-display text-[18px] font-medium leading-tight text-foreground group-hover:text-accent transition-colors">
                        {job.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        <span>{job.company}</span>
                        <span className="text-border">·</span>
                        <span>{job.location}</span>
                        <span className="text-border">·</span>
                        <span>{cityCode(job.location)}</span>
                      </div>
                    </div>
                    <div className="col-span-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-2">
                      {job.internship ? "Internship" : "Full-time"}
                    </div>
                    <div className="col-span-3 text-right font-mono text-[12px] tabular-nums text-gold md:col-span-2">
                      {job.salary_range ?? <span className="text-muted-foreground/50">— undisclosed</span>}
                    </div>
                    <div className="col-span-3 text-right font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-2">
                      {timeAgo(job.scraped_at)}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* PAGINATION */}
        {data && data.pages > 1 && (
          <div className="mt-8 flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Page {data.page} of {data.pages}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFilters({ ...filters, page: Math.max(1, data.page - 1) })}
                disabled={data.page === 1}
                className="h-9 border border-border bg-card px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:opacity-30"
              >
                ← Prev
              </button>
              {Array.from({ length: data.pages }, (_, i) => i + 1)
                .slice(0, 8)
                .map((p) => (
                  <button
                    key={p}
                    onClick={() => setFilters({ ...filters, page: p })}
                    className={cn(
                      "h-9 w-9 border font-mono text-[12px] tabular-nums transition-colors",
                      p === data.page
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                    )}
                  >
                    {p}
                  </button>
                ))}
              <button
                onClick={() => setFilters({ ...filters, page: Math.min(data.pages, data.page + 1) })}
                disabled={data.page === data.pages}
                className="h-9 border border-border bg-card px-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground disabled:opacity-30"
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </section>

      <Footer />
    </div>
  );
}
