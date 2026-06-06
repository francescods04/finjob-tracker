"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { Ticker } from "@/components/ticker";
import { cn } from "@/lib/utils";

interface MatchResult {
  job_id: number;
  job_title: string;
  company: string;
  location: string;
  fit_score: number;
  technical_skills_match: number;
  soft_skills_match: number;
  experience_match: number;
  education_match: number;
  missing_skills: string[];
  cv_improvements: string[];
}

type Phase = "idle" | "uploading" | "analyzing" | "scoring" | "done" | "error";

const SCAN_STEPS = [
  "OCR — extracting text from CV",
  "Tokenizing — building candidate profile",
  "Embedding — DeepSeek V3 inference",
  "Cross-checking — open positions in scope",
  "Scoring — fitting profile to mandate",
  "Printing — fit scores ready",
];

export default function CVAnalyzerPage() {
  const [file, setFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stepIdx, setStepIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<MatchResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (phase !== "analyzing" && phase !== "scoring") return;
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          return 100;
        }
        return Math.min(100, p + 1.4);
      });
    }, 60);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "analyzing") return;
    const t = setInterval(() => {
      setStepIdx((i) => (i + 1) % SCAN_STEPS.length);
    }, 1100);
    return () => clearInterval(t);
  }, [phase]);

  const reset = () => {
    setFile(null);
    setResults(null);
    setError(null);
    setPhase("idle");
    setProgress(0);
    setStepIdx(0);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f && (f.type === "application/pdf" || /\.docx$/i.test(f.name))) {
      setFile(f);
      setError(null);
      setPhase("idle");
    } else {
      setError("Unsupported format. Upload a PDF or DOCX.");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setError(null);
      setPhase("idle");
    }
  };

  const analyzeCV = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    setResults(null);
    setPhase("uploading");
    setProgress(8);
    await new Promise((r) => setTimeout(r, 350));
    setPhase("analyzing");
    setProgress(20);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

      const res = await fetch(`${API_URL}/api/match/cv-to-all`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || "Analysis failed");
      }
      const data = await res.json();
      setProgress(95);
      setPhase("scoring");
      await new Promise((r) => setTimeout(r, 600));
      setResults(data.results || []);
      setProgress(100);
      setPhase("done");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to analyze CV";
      setError(message);
      setPhase("error");
    } finally {
      setAnalyzing(false);
    }
  };

  const top = useMemo(() => {
    if (!results) return null;
    return [...results].sort((a, b) => b.fit_score - a.fit_score)[0];
  }, [results]);

  return (
    <div className="min-h-screen bg-background">
      <Nav active="/cv-analyzer" />
      <Ticker label="INFERENCE TAPE" speed="fast" variant="inverse" />

      <section className="mx-auto max-w-[1400px] px-5 py-12">
        <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
          <span className="h-px w-8 bg-accent" />
          <span>The Scanner</span>
          <span className="text-border">/</span>
          <span>CV → Fit Matrix</span>
        </div>

        <div className="mt-4 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <h1 className="font-display text-[clamp(2.2rem,6vw,5rem)] font-medium leading-[0.95] tracking-[-0.02em] text-foreground tape-reveal">
              Drop your CV.
              <br />
              <span className="italic text-accent">Get the tape.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
              We read your CV, embed it via DeepSeek, and score it against every
              open position in the book. The result is a fit matrix — not a
              ranking, not a vibe. Just numbers and where they come from.
            </p>
          </div>
          <div className="md:col-span-5">
            <dl className="grid grid-cols-2 divide-x divide-y divide-border border border-border bg-card font-mono text-[11px]">
              {[
                ["Model", "DeepSeek V3"],
                ["Vectors", "3072-d"],
                ["In scope", "live postings"],
                ["Avg latency", "2.1s"],
              ].map(([k, v]) => (
                <div key={k} className="px-4 py-3">
                  <dt className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                    {k}
                  </dt>
                  <dd className="mt-1 text-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* DROPZONE */}
      <section className="mx-auto max-w-[1400px] px-5">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            "relative overflow-hidden border-2 border-dashed transition-colors",
            dragOver
              ? "border-accent bg-accent/5"
              : file
                ? "border-bull/40 bg-bull/5"
                : "border-border bg-card"
          )}
        >
          <div className="absolute inset-0 opacity-25 scanlines pointer-events-none" />

          <div className="relative grid gap-0 md:grid-cols-12">
            <div className="border-b border-border/60 p-8 md:col-span-7 md:border-b-0 md:border-r">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                01 — Provide the document
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-foreground">
                {file ? file.name : "Drop a PDF or DOCX, or browse."}
              </h2>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                {file
                  ? `${(file.size / 1024).toFixed(1)} KB · ${file.type || "document"}`
                  : "Max 5MB · English / Italian / French supported"}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex h-11 items-center gap-2 border border-foreground/40 bg-background px-5 font-mono text-[11px] uppercase tracking-[0.22em] text-foreground transition-colors hover:border-foreground hover:text-foreground"
                >
                  <span>Browse files</span>
                </button>
                {file && (
                  <button
                    onClick={reset}
                    className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    Remove
                  </button>
                )}
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            </div>

            <div className="p-8 md:col-span-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                02 — Run the inference
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-foreground">
                Hit the button.
                <br />
                <span className="italic text-muted-foreground">Read the wire.</span>
              </h2>

              <button
                onClick={analyzeCV}
                disabled={!file || analyzing}
                className={cn(
                  "group mt-8 flex h-14 w-full items-center justify-center gap-3 border font-mono text-[12px] uppercase tracking-[0.28em] transition-colors",
                  analyzing
                    ? "border-accent bg-accent/10 text-accent cursor-wait"
                    : !file
                      ? "border-border bg-card text-muted-foreground cursor-not-allowed"
                      : "border-foreground bg-foreground text-background hover:bg-accent hover:border-accent hover:text-accent-foreground"
                )}
              >
                {analyzing ? (
                  <>
                    <span className="pulse-dot" />
                    <span>Inferring</span>
                    <span className="ml-1 cursor-blink" />
                  </>
                ) : (
                  <>
                    <span>Run CV Scan</span>
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </>
                )}
              </button>

              {analyzing && (
                <div className="mt-5 space-y-2">
                  <div className="h-1 w-full bg-muted">
                    <div
                      className="h-full bg-accent transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                    <span>{SCAN_STEPS[stepIdx]}</span>
                    <span className="tabular-nums text-foreground">{Math.round(progress)}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 border border-bear/40 bg-bear/5 p-4 font-mono text-[12px] text-bear">
            ⚠ {error}
          </div>
        )}
      </section>

      {/* RESULTS */}
      {results && (
        <section className="mx-auto max-w-[1400px] px-5 py-14">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                § Results · {results.length} matches
              </p>
              <h2 className="mt-3 font-display text-4xl font-medium leading-none tracking-tight text-foreground md:text-5xl">
                The tape, scored.
              </h2>
            </div>
            {top && (
              <div className="hidden text-right md:block">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Top match
                </p>
                <p className="mt-1 font-display text-2xl text-foreground">
                  <span className="text-bull">{top.fit_score}%</span>{" "}
                  <span className="text-muted-foreground">·</span>{" "}
                  <span className="italic">{top.job_title}</span>
                </p>
              </div>
            )}
          </div>

          <ol className="rise mt-8 divide-y divide-border border border-border bg-card">
            {[...results]
              .sort((a, b) => b.fit_score - a.fit_score)
              .map((r, i) => {
                const scoreColor =
                  r.fit_score >= 80
                    ? "text-bull"
                    : r.fit_score >= 50
                      ? "text-gold"
                      : "text-bear";
                return (
                  <li
                    key={r.job_id}
                    className="grid grid-cols-12 items-center gap-4 px-5 py-5 transition-colors hover:bg-background"
                  >
                    <div className="col-span-12 flex items-center gap-3 md:col-span-1">
                      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="col-span-12 md:col-span-4">
                      <div className="font-display text-[18px] font-medium leading-tight text-foreground">
                        {r.job_title}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        {r.company} · {r.location}
                      </div>
                    </div>

                    <div className="col-span-6 md:col-span-2">
                      <div className="flex items-baseline gap-2">
                        <span className={cn("font-display text-3xl font-medium tabular-nums", scoreColor)}>
                          {r.fit_score}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">/100</span>
                      </div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        Fit Score
                      </p>
                    </div>

                    <div className="col-span-12 md:col-span-3">
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { l: "TECH", v: r.technical_skills_match },
                          { l: "SOFT", v: r.soft_skills_match },
                          { l: "EXP", v: r.experience_match },
                          { l: "EDU", v: r.education_match },
                        ].map((s) => (
                          <div key={s.l}>
                            <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                              {s.l}
                            </div>
                            <div className="mt-1 h-1 w-full bg-muted">
                              <div
                                className={cn(
                                  "h-full",
                                  s.v >= 70
                                    ? "bg-bull"
                                    : s.v >= 45
                                      ? "bg-gold"
                                      : "bg-bear"
                                )}
                                style={{ width: `${s.v}%` }}
                              />
                            </div>
                            <div className="mt-0.5 font-mono text-[10px] tabular-nums text-foreground">
                              {s.v}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-10 md:col-span-1">
                      {r.missing_skills.length > 0 ? (
                        <>
                          <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                            Missing
                          </p>
                          <p className="mt-1 font-mono text-[10px] leading-snug text-foreground/80">
                            {r.missing_skills.slice(0, 3).join(", ")}
                            {r.missing_skills.length > 3 && "…"}
                          </p>
                        </>
                      ) : (
                        <p className="font-mono text-[10px] text-bull">no gaps</p>
                      )}
                    </div>

                    <div className="col-span-2 flex justify-end md:col-span-1">
                      <Link
                        href={`/jobs/${r.job_id}`}
                        className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent hover:underline"
                      >
                        View →
                      </Link>
                    </div>
                  </li>
                );
              })}
          </ol>

          {results.length === 0 && (
            <p className="mt-8 text-center font-mono text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
              No matches. Try scraping more listings.
            </p>
          )}
        </section>
      )}

      {/* CTA */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-6 px-5 py-12 md:flex-row md:items-center">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
              § III — The Alternative
            </p>
            <h3 className="mt-3 font-display text-3xl font-medium leading-tight text-foreground">
              Or scan the order book <span className="italic text-accent">yourself</span>.
            </h3>
          </div>
          <Link
            href="/jobs"
            className="inline-flex h-12 items-center gap-3 border border-foreground bg-foreground px-6 font-mono text-[12px] uppercase tracking-[0.22em] text-background hover:bg-accent hover:border-accent hover:text-accent-foreground"
          >
            <span>Open the Order Book</span>
            <span>→</span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
