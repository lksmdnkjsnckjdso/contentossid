"use client";

import { useState, useEffect } from "react";

export default function LoadingGate({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"loading" | "done">("loading");
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const il = document.getElementById("instant-loader");
    if (il) il.classList.add("hidden");

    const DURATION = 800;
    const start = Date.now();

    const tick = () => {
      const elapsed = Date.now() - start;
      const raw = Math.min(elapsed / DURATION, 1);
      const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;
      setPct(Math.round(eased * 100));
      if (elapsed < DURATION) requestAnimationFrame(tick);
      else setPhase("done");
    };
    const raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, []);

  if (phase === "done") return <>{children}</>;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg-void">
      <div className="flex flex-col items-center gap-4">
        <span className="font-display text-[24px] font-semibold text-tx-1 tracking-[-0.6px]">ContentOS</span>
        <div className="w-[160px] h-[2px] bg-white/[0.04] rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
