import { cn } from "@/lib/utils";

export type TickerItem = {
  symbol: string;
  name?: string;
  price: string;
  change: number; // pct
  city?: string;
};

const TAPE: TickerItem[] = [
  { symbol: "GS", name: "GOLDMAN SACHS", price: "487.21", change: +1.42, city: "LON" },
  { symbol: "JPM", name: "J.P. MORGAN", price: "212.04", change: +0.86, city: "LON" },
  { symbol: "MS", name: "MORGAN STANLEY", price: "98.77", change: -0.31, city: "LON" },
  { symbol: "BNP", name: "BNP PARIBAS", price: "63.18", change: +0.54, city: "PAR" },
  { symbol: "DBK", name: "DEUTSCHE BANK", price: "15.62", change: -0.92, city: "FRA" },
  { symbol: "UBS", name: "UBS GROUP", price: "29.81", change: +2.07, city: "ZUR" },
  { symbol: "HSBA", name: "HSBC", price: "8.94", change: -0.18, city: "LON" },
  { symbol: "BARC", name: "BARCLAYS", price: "2.41", change: +0.41, city: "LON" },
  { symbol: "ACA", name: "CRÉDIT AGRICOLE", price: "13.27", change: -1.14, city: "PAR" },
  { symbol: "SAN", name: "SANTANDER", price: "4.62", change: +0.27, city: "MAD" },
  { symbol: "ISP", name: "INTESA SANPAOLO", price: "3.85", change: +0.93, city: "MIL" },
  { symbol: "BBVA", name: "BBVA", price: "9.71", change: -0.44, city: "MAD" },
  { symbol: "NG", name: "NATIXIS", price: "5.49", change: +0.12, city: "PAR" },
  { symbol: "SGE", name: "SOCIÉTÉ GÉNÉRALE", price: "23.10", change: -0.61, city: "PAR" },
  { symbol: "CS", name: "CREDIT SUISSE", price: "0.00", change: 0.0, city: "ZUR" },
  { symbol: "RBS", name: "NATWEST", price: "3.31", change: +0.18, city: "LON" },
];

function Cell({ item }: { item: TickerItem }) {
  const up = item.change > 0;
  const flat = item.change === 0;
  return (
    <div className="flex shrink-0 items-center gap-3 border-r border-border/60 px-5 py-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        {item.city}
      </span>
      <span className="font-mono text-[12px] font-semibold text-foreground">
        {item.symbol}
      </span>
      {item.name && (
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground lg:inline">
          {item.name}
        </span>
      )}
      <span className="font-mono text-[12px] tabular-nums text-foreground">
        {item.price}
      </span>
      <span
        className={cn(
          "font-mono text-[11px] tabular-nums",
          flat ? "text-muted-foreground" : up ? "text-bull" : "text-bear"
        )}
      >
        {flat ? "— 0.00%" : `${up ? "▲" : "▼"} ${Math.abs(item.change).toFixed(2)}%`}
      </span>
    </div>
  );
}

export function Ticker({
  variant = "default",
  label = "Tape",
  speed = "default",
}: {
  variant?: "default" | "inverse";
  label?: string;
  speed?: "slow" | "default" | "fast";
}) {
  const speedClass =
    speed === "slow" ? "marquee-slow" : speed === "fast" ? "marquee-fast" : "";

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border-y",
        variant === "inverse"
          ? "border-foreground/20 bg-foreground text-background"
          : "border-border bg-card"
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 left-0 z-10 flex items-center gap-2 border-r px-3 font-mono text-[10px] uppercase tracking-[0.22em]",
          variant === "inverse"
            ? "border-background/20 bg-foreground text-background"
            : "border-border bg-background text-foreground"
        )}
      >
        <span className="pulse-dot text-bull" />
        <span>{label}</span>
      </div>
      <div className="marquee-paused pl-32">
        <div className={cn("marquee py-1.5", speedClass)}>
          {[...TAPE, ...TAPE].map((item, i) => (
            <Cell key={`${item.symbol}-${i}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
