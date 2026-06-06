"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchJob, type Job } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [id, setId] = useState<string | null>(null);

  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    fetchJob(parseInt(id))
      .then(setJob)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !job) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">
        Loading...
      </div>
    );
  }

  const hasDetails =
    job.description ||
    (job.requirements && job.requirements.length > 0) ||
    job.salary_range ||
    job.duration ||
    job.start_date ||
    job.closing_date ||
    (job.qualifications && job.qualifications.length > 0) ||
    (job.benefits && job.benefits.length > 0) ||
    job.application_process;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-primary text-lg font-bold">&#9670;</span>
            <span className="font-semibold text-sm tracking-wide">FINJOB</span>
          </Link>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <Link
              href="/jobs"
              className="text-foreground transition-colors"
            >
              Jobs
            </Link>
            <Link
              href="/cv-analyzer"
              className="hover:text-foreground transition-colors"
            >
              CV Analyzer
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <Link
          href="/jobs"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block"
        >
          &larr; Back to jobs
        </Link>

        <Card className="bg-card border-border p-6 space-y-6">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  {job.internship ? "Internship" : "Full-time"}
                </Badge>
                {job.duration && (
                  <Badge className="bg-muted text-muted-foreground border-border">
                    {job.duration}
                  </Badge>
                )}
              </div>
              <h1 className="text-xl font-bold text-foreground leading-tight mb-2">
                {job.title}
              </h1>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{job.company}</span>
                {job.location && (
                  <>
                    <span className="text-border">|</span>
                    <span>{job.location}</span>
                  </>
                )}
                {job.salary_range && (
                  <>
                    <span className="text-border">|</span>
                    <span className="text-primary font-medium">
                      {job.salary_range}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Key Info Grid */}
          {(job.start_date || job.closing_date || job.application_process) && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg border border-border">
              {job.start_date && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Start Date
                  </div>
                  <div className="text-sm text-foreground font-medium">
                    {job.start_date}
                  </div>
                </div>
              )}
              {job.closing_date && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Closing Date
                  </div>
                  <div className="text-sm text-foreground font-medium">
                    {job.closing_date}
                  </div>
                </div>
              )}
              {job.duration && (
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Duration
                  </div>
                  <div className="text-sm text-foreground font-medium">
                    {job.duration}
                  </div>
                </div>
              )}
              {job.application_process && (
                <div className="col-span-full">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-0.5">
                    Application Process
                  </div>
                  <div className="text-sm text-foreground">
                    {job.application_process}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Description */}
          {job.description && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full" />
                Description
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {job.description}
              </p>
            </div>
          )}

          {/* Requirements */}
          {job.requirements && job.requirements.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full" />
                Requirements
              </h2>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                {job.requirements.map((req, i) => (
                  <li key={i}>{req}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Qualifications */}
          {job.qualifications && job.qualifications.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full" />
                Qualifications
              </h2>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                {job.qualifications.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Benefits */}
          {job.benefits && job.benefits.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                <span className="w-1 h-4 bg-primary rounded-full" />
                Benefits
              </h2>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                {job.benefits.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-border">
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-medium h-9 px-4 hover:bg-primary/80 transition-all"
            >
              Apply on Company Site &rarr;
            </a>
            <Link
              href="/cv-analyzer"
              className="inline-flex items-center justify-center rounded-lg border border-border bg-background text-muted-foreground text-sm font-medium h-9 px-4 hover:bg-muted hover:text-foreground transition-all"
            >
              Analyze with CV &rarr;
            </Link>
          </div>
        </Card>

        <div className="mt-6 text-xs text-muted-foreground text-center">
          Scraped on {new Date(job.scraped_at).toLocaleString()} &middot;{" "}
          Source: {job.source_site}
        </div>
      </main>
    </div>
  );
}
