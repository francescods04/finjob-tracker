import Link from "next/link";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Tape", num: "01" },
  { href: "/jobs", label: "Order Book", num: "02" },
  { href: "/cv-analyzer", label: "CV Scanner", num: "03" },
];

export function Nav({ active = "/" }: { active?: "/" | "/jobs" | "/cv-analyzer" }) {
  const today = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date()).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      {/* Top dateline strip */}
      <div className="border-b border-border/60">
        <div className="mx-auto flex h-7 max-w-[1400px] items-center justify-between px-5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="font-mono">{today}</span>
            <span className="hidden sm:inline">EDITION №&nbsp;0427</span>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <span>LONDON 09:42 BST</span>
            <span>FRANKFURT 10:42 CEST</span>
            <span className="flex items-center gap-1.5 text-bull">
              <span className="pulse-dot inline-block" />
              <span className="font-mono">TAPE&nbsp;LIVE</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span>EUR/USD&nbsp;<span className="text-foreground font-mono">1.0834</span></span>
            <span className="text-bull font-mono">+0.12%</span>
          </div>
        </div>
      </div>

      {/* Main masthead row */}
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-5">
        <Link href="/" className="group flex items-center gap-3">
          <span
            aria-hidden
            className="grid h-9 w-9 place-items-center border border-foreground/30 bg-card text-foreground transition-all group-hover:border-accent group-hover:text-accent"
          >
            <span className="font-display text-lg leading-none">F</span>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[19px] font-semibold tracking-tight text-foreground">
              FINJOB<span className="text-accent">{"//"}</span>TRACKER
            </span>
            <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.22em] text-muted-foreground">
              European Finance Internship Tape
            </span>
          </div>
        </Link>

        <nav className="hidden items-stretch md:flex">
          {NAV.map((item) => {
            const isActive = active === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-2 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-colors",
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span className="text-accent/80">{item.num}</span>
                <span>{item.label}</span>
                {isActive && (
                  <span className="absolute inset-x-3 -bottom-[1px] h-[2px] bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 border border-border bg-card px-2.5 py-1.5 lg:flex">
            <svg width="12" height="12" viewBox="0 0 12 12" className="text-muted-foreground">
              <circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" />
              <path d="M8 8l3 3" stroke="currentColor" strokeLinecap="square" />
            </svg>
            <input
              aria-label="Search listings"
              placeholder="SEARCH TICKER, FIRM, CITY…"
              className="w-56 bg-transparent font-mono text-[11px] uppercase tracking-[0.15em] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
            />
            <kbd className="ml-2 border border-border px-1 py-0.5 font-mono text-[9px] text-muted-foreground">⌘K</kbd>
          </div>
          <Link
            href="/cv-analyzer"
            className="group inline-flex h-9 items-center gap-2 border border-foreground bg-foreground px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-background transition-colors hover:bg-accent hover:border-accent hover:text-accent-foreground"
          >
            <span>Scan CV</span>
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
