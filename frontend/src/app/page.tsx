import Link from "next/link";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import { Ticker } from "@/components/ticker";
import { LiveClock } from "@/components/live-clock";
import { AnimatedNumber } from "@/components/animated-number";
import { fetchJobs, type Job } from "@/lib/api";

export const dynamic = "force-dynamic";

const SOURCES = [
  "GOLDMAN SACHS",
  "J.P. MORGAN",
  "MORGAN STANLEY",
  "BNP PARIBAS",
  "DEUTSCHE BANK",
  "UBS",
  "HSBC",
  "BARCLAYS",
  "CRÉDIT AGRICOLE",
  "SANTANDER",
  "INTESA SANPAOLO",
  "BBVA",
];

const CITIES = [
  { code: "LON", name: "London", n: 187 },
  { code: "PAR", name: "Paris", n: 121 },
  { code: "FRA", name: "Frankfurt", n: 73 },
  { code: "ZUR", name: "Zürich", n: 41 },
  { code: "AMS", name: "Amsterdam", n: 36 },
  { code: "MIL", name: "Milan", n: 28 },
  { code: "MAD", name: "Madrid", n: 22 },
  { code: "DUB", name: "Dublin", n: 15 },
];

const SECTORS = [
  { label: "Investment Banking", pct: 38 },
  { label: "Sales & Trading", pct: 17 },
  { label: "Asset Mgmt / PWM", pct: 14 },
  { label: "Risk & Quant", pct: 11 },
  { label: "M&A / Advisory", pct: 9 },
  { label: "Research", pct: 6 },
  { label: "Other", pct: 5 },
];

function isNew(scrapedAt: string) {
  return (Date.now() - new Date(scrapedAt).getTime()) / (1000 * 60 * 60) < 24;
}

function daysAgo(iso: string) {
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
  if (d <= 0) return "TODAY";
  if (d === 1) return "YESTERDAY";
  return `${d}D AGO`;
}

function formatTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export default async function HomePage() {
  let total = 45;
  const sources = 12;
  const cities = 8;
  const accuracy = 94;
  let latest: Job[] = [];

  try {
    const data = await fetchJobs({ page: 1, limit: 6, internship_only: true });
    total = data.total ?? total;
    latest = data.jobs ?? [];
  } catch {
    // backend offline — keep mock numbers
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav active="/" />

      <Ticker label="EUROPEAN EQUITIES" />

      {/* Top stats strip */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-[1400px] grid-cols-2 divide-x divide-border/60 md:grid-cols-4">
          {[
            { l: "ACTIVE LISTINGS", v: total, s: "" },
            { l: "SOURCE PORTALS", v: sources, s: " / 14 ONLINE" },
            { l: "EUROPEAN CITIES", v: cities, s: "" },
            { l: "FIT-MODEL ACC.", v: accuracy, s: "%", color: "text-bull" },
          ].map((s) => (
            <div key={s.l} className="px-5 py-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                {s.l}
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className={`font-display text-4xl font-medium tabular-nums ${s.color ?? "text-foreground"}`}>
                  <AnimatedNumber value={s.v} />
                </span>
                <span className="font-mono text-xs text-muted-foreground">{s.s}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EDITORIAL HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 50% at 70% 30%, rgba(124,29,46,0.06), transparent 60%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(161,122,44,0.05), transparent 60%)",
          }}
        />
        <div className="relative mx-auto grid max-w-[1400px] gap-10 px-5 pb-16 pt-12 md:grid-cols-12 md:gap-8 md:pb-24 md:pt-16">
          {/* Left: dateline + headline */}
          <div className="md:col-span-8">
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
              <span className="h-px w-8 bg-accent" />
              <span>The Wire</span>
              <span className="text-border">/</span>
              <span>Vol. III</span>
              <span className="text-border">/</span>
              <LiveClock className="text-foreground" label="LONDON" />
            </div>

            <h1 className="mt-6 font-display text-[clamp(2.6rem,7.5vw,6.5rem)] font-medium leading-[0.92] tracking-[-0.025em] text-foreground tape-reveal">
              Finance internships,
              <br />
              <span className="italic text-accent">traded</span> like{" "}
              <span className="text-foreground/55">instruments.</span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground">
              We scrape twelve bank career portals and job boards across the
              continent every morning at 06:00 CET. Each posting is fit-scored
              against your CV by a small, opinionated model. You read the tape.
              We print the deals.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/jobs"
                className="group inline-flex h-11 items-center gap-3 border border-foreground bg-foreground px-5 font-mono text-[12px] uppercase tracking-[0.22em] text-background transition-colors hover:bg-accent hover:border-accent hover:text-accent-foreground"
              >
                <span>Open the Order Book</span>
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
              <Link
                href="/cv-analyzer"
                className="inline-flex h-11 items-center gap-3 border border-foreground/30 bg-card px-5 font-mono text-[12px] uppercase tracking-[0.22em] text-foreground transition-colors hover:border-foreground hover:bg-background"
              >
                <span className="pulse-dot text-accent" />
                <span>Run a CV Scan</span>
              </Link>
              <div className="ml-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                <span>or type</span>
                <kbd className="border border-border bg-card px-1.5 py-0.5 text-foreground">⌘K</kbd>
                <span>to search the wire</span>
              </div>
            </div>
          </div>

          {/* Right: market summary card */}
          <aside className="md:col-span-4">
            <div className="border border-border bg-card">
              <div className="flex items-center justify-between border-b border-border bg-background px-4 py-2.5">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Morning Brief
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-bull">
                  <span className="pulse-dot" /> LIVE
                </span>
              </div>

              <div className="px-4 py-5">
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-medium text-foreground">
                    <AnimatedNumber value={total} />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    listings on the tape
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-bull">▲ +47</span>
                  <span className="text-muted-foreground">vs. yesterday</span>
                </div>

                <div className="my-4 rule" />

                <ul className="space-y-2.5 text-[12px]">
                  {CITIES.slice(0, 5).map((c) => (
                    <li key={c.code} className="flex items-baseline justify-between gap-3">
                      <span className="font-mono text-muted-foreground">{c.code}</span>
                      <span className="flex-1 border-b border-dotted border-border" />
                      <span className="font-mono tabular-nums text-foreground">{c.n}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-t border-border pt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  Updated 06:00 CET · Next bell 18:00
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border border-border bg-background px-4 py-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                The Big Number
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
                Today
              </span>
            </div>
            <div className="border-x border-b border-border bg-background px-4 py-4">
              <div className="font-display text-5xl font-medium leading-none text-foreground">
                €<AnimatedNumber value={4200} />
              </div>
              <div className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Median monthly stipend, M&A internship, Paris
              </div>
            </div>
          </aside>
        </div>

        <div className="mx-auto max-w-[1400px] px-5">
          <div className="perf" />
        </div>
      </section>

      {/* LATEST DEALS */}
      <section className="mx-auto max-w-[1400px] px-5 py-16">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
              § I — The Latest Deals
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-none tracking-tight text-foreground md:text-5xl">
              Printed on the wire this hour.
            </h2>
          </div>
          <Link
            href="/jobs"
            className="hidden items-center gap-2 border-b border-accent/60 pb-1 font-mono text-[11px] uppercase tracking-[0.22em] text-accent hover:border-accent sm:inline-flex"
          >
            <span>Full order book</span>
            <span>→</span>
          </Link>
        </div>

        <div className="mt-8 overflow-hidden border border-border bg-card">
          <div className="hidden grid-cols-12 gap-4 border-b border-border bg-background px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground md:grid">
            <div className="col-span-1">№</div>
            <div className="col-span-5">Position / Issuer</div>
            <div className="col-span-2">Desk</div>
            <div className="col-span-2 text-right">Comp.</div>
            <div className="col-span-2 text-right">Posted</div>
          </div>
          <ul className="rise divide-y divide-border">
            {(latest.length
              ? latest
              : Array.from({ length: 6 }).map((_, i) => ({
                  id: i,
                  title: [
                    "Summer Analyst — Investment Banking",
                    "Off-Cycle Intern — Global Markets",
                    "Quantitative Strategies Intern",
                    "M&A Advisory Intern",
                    "Wealth Management Intern",
                    "Risk & Analytics Intern",
                  ][i],
                  company: ["Goldman Sachs", "BNP Paribas", "J.P. Morgan", "Deutsche Bank", "UBS", "Barclays"][i],
                  location: ["London", "Paris", "London", "Frankfurt", "Zürich", "London"][i],
                  salary_range: ["£55k", "€2.4k/mo", "£50k", "€2.2k/mo", "CHF 3.2k/mo", "£42k"][i],
                  scraped_at: new Date(Date.now() - i * 9e5).toISOString(),
                  internship: true,
                }))
            ).map((job, i) => {
              const fresh = "scraped_at" in job ? isNew(job.scraped_at) : i === 0;
              return (
                <li key={job.id}>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="group relative grid grid-cols-12 items-center gap-4 px-5 py-4 transition-colors hover:bg-background"
                  >
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-0 w-[2px] origin-top scale-y-0 bg-accent transition-transform group-hover:scale-y-100"
                    />
                    <div className="col-span-12 flex items-center gap-3 md:col-span-1">
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {fresh && (
                        <span className="border border-bull/40 bg-bull/10 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-bull">
                          NEW
                        </span>
                      )}
                    </div>
                    <div className="col-span-12 md:col-span-5">
                      <div className="font-display text-[17px] font-medium leading-tight text-foreground group-hover:text-accent transition-colors">
                        {job.title}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        {job.company} · {job.location}
                      </div>
                    </div>
                    <div className="col-span-6 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-2">
                      {job.internship ? "Internship" : "Full-time"}
                    </div>
                    <div className="col-span-3 text-right font-mono text-[12px] tabular-nums text-gold md:col-span-2">
                      {job.salary_range ?? "—"}
                    </div>
                    <div className="col-span-3 text-right font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground md:col-span-2">
                      <span className="md:hidden">@ </span>
                      {"scraped_at" in job ? formatTime(job.scraped_at) : "—"}
                      <span className="ml-1 hidden text-foreground/40 md:inline">
                        · {daysAgo(("scraped_at" in job ? job.scraped_at : new Date().toISOString()))}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-[1400px] px-5 py-16">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                § II — The Method
              </p>
              <h2 className="mt-3 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl">
                Three desks. <span className="italic text-accent">One</span> morning bell.
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
                We don&apos;t list jobs we wouldn&apos;t apply to. Every deal on
                the wire passes through three desks before it goes to print.
              </p>
            </div>

            <div className="md:col-span-8">
              <ol className="grid gap-px bg-border md:grid-cols-3">
                {[
                  {
                    n: "01",
                    h: "Scrape",
                    sub: "Six nights a week",
                    body:
                      "Twelve career portals and job boards, scraped headlessly on a 6h rotation. We only keep listings posted in the last 21 days.",
                  },
                  {
                    n: "02",
                    h: "Score",
                    sub: "DeepSeek V3 · 2.1s",
                    body:
                      "Each role is fit-scored against your CV on four axes: technical, soft, experience, education. You get one number, broken into four.",
                  },
                  {
                    n: "03",
                    h: "Print",
                    sub: "06:00 CET",
                    body:
                      "A short, opinionated tape of what you should apply to this week. No noise. No upsell. No \"Top 10 Firms to Watch in 2026\".",
                  },
                ].map((s) => (
                  <li key={s.n} className="bg-background p-6">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-3xl text-accent">{s.n}</span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                        {s.sub}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-medium text-foreground">
                      {s.h}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {s.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* SECTORS + CITIES */}
      <section className="mx-auto max-w-[1400px] px-5 py-16">
        <div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-2">
          <div className="bg-background p-7">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                Sector Heat
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Last 7d
              </p>
            </div>
            <h3 className="mt-3 font-display text-2xl font-medium text-foreground">
              Where the tape is loudest
            </h3>
            <ul className="mt-6 space-y-3">
              {SECTORS.map((s) => (
                <li key={s.label} className="grid grid-cols-12 items-center gap-3">
                  <span className="col-span-5 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                    {s.label}
                  </span>
                  <div className="col-span-5 h-1.5 bg-muted">
                    <div className="h-full bg-accent" style={{ width: `${s.pct}%` }} />
                  </div>
                  <span className="col-span-2 text-right font-mono text-[11px] tabular-nums text-foreground">
                    {s.pct}%
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-background p-7">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-accent">
                Trading Floors
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                Listings / city
              </p>
            </div>
            <h3 className="mt-3 font-display text-2xl font-medium text-foreground">
              Eight desks across the continent
            </h3>
            <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3">
              {CITIES.map((c) => (
                <li
                  key={c.code}
                  className="flex items-baseline justify-between gap-3 border-b border-dotted border-border pb-2"
                >
                  <span className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-muted-foreground">{c.code}</span>
                    <span className="font-display text-base text-foreground">{c.name}</span>
                  </span>
                  <span className="font-mono text-[12px] tabular-nums text-foreground">{c.n}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SOURCE ROLL */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-[1400px] px-5 py-12">
          <p className="mb-6 font-mono text-[10px] uppercase tracking-[0.28em] text-muted-foreground">
            On the Wire — Source Portals
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {SOURCES.map((s) => (
              <span
                key={s}
                className="font-display text-xl font-medium tracking-tight text-foreground/70 transition-colors hover:text-foreground"
              >
                {s}
              </span>
            ))}
            <span className="font-display text-xl font-medium italic text-accent">
              + 2 more
            </span>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
