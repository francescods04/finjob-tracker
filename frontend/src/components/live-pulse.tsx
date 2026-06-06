"use client";

import { useEffect, useState } from "react";

export function LivePulse({ className = "" }: { className?: string }) {
  // Slight "burst" of opacity so it feels alive
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    const id = setInterval(() => setPulse((p) => !p), 1600);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`relative inline-flex h-2 w-2 ${className}`} aria-hidden>
      <span className="absolute inset-0 rounded-full bg-bull" />
      <span
        className={`absolute inset-0 rounded-full bg-bull transition-opacity duration-700 ${
          pulse ? "opacity-0" : "opacity-70"
        }`}
        style={{ animation: "pulse 1.6s cubic-bezier(0,0,0.2,1) infinite" }}
      />
    </span>
  );
}
