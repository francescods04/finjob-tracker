"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function LiveClock({
  className,
  tz = "Europe/London",
  label = "LONDON",
}: {
  className?: string;
  tz?: string;
  label?: string;
}) {
  const [now, setNow] = useState<string>("--:--:--");

  useEffect(() => {
    const update = () => {
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
          timeZone: tz,
        }).format(new Date())
      );
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [tz]);

  return (
    <span className={cn("inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em]", className)}>
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground tabular-nums">{now}</span>
    </span>
  );
}
