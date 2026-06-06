import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border bg-background">
      <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
      <div className="mx-auto max-w-[1400px] px-5 py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className="grid h-9 w-9 place-items-center border border-foreground/30 bg-card text-foreground"
              >
                <span className="font-display text-lg leading-none">F</span>
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-display text-[18px] font-semibold tracking-tight text-foreground">
                  FINJOB<span className="text-accent">{"//"}</span>TRACKER
                </span>
                <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
                  A.€. 1783 · 19 Rue de la Bourse
                </span>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
              An open wire for European finance internships. Aggregated from
              twelve career portals and job boards, ranked by fit, printed
              fresh every morning at 06:00 CET.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
              Set in Fraunces &amp; JetBrains Mono · Printed on the open web
            </p>
          </div>

          <div className="md:col-span-2">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
              The Wire
            </p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="text-muted-foreground hover:text-foreground">Tape</Link></li>
              <li><Link href="/jobs" className="text-muted-foreground hover:text-foreground">Order Book</Link></li>
              <li><Link href="/cv-analyzer" className="text-muted-foreground hover:text-foreground">CV Scanner</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
              Desks
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>London</li>
              <li>Paris</li>
              <li>Frankfurt</li>
              <li>Zürich</li>
              <li>Madrid</li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-accent">
              Colophon
            </p>
            <dl className="space-y-1.5 font-mono text-[11px] text-muted-foreground">
              <div className="flex justify-between gap-3">
                <dt>Edition</dt><dd className="text-foreground">№ 0427</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Stack</dt><dd className="text-foreground">Next.js · FastAPI · PG</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Inference</dt><dd className="text-foreground">DeepSeek-V3</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt>Next bell</dt><dd className="text-foreground">06:00 CET</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-5 font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground sm:flex-row sm:items-center">
          <span>© MMXXVI · FinJob Tracker v0.1.0</span>
          <span className="flex items-center gap-3">
            <span className="text-bull">● 14 SOURCES UP</span>
            <span>0 SOURCES DOWN</span>
            <span>SCRAPE LATENCY 4.2s</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
