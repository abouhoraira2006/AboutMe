"use client";

import { useEffect, useRef } from "react";

/**
 * Petroleum well-log depth rail: a vertical meter scale along the start edge
 * (left in LTR, right in RTL) whose live chip tracks scroll depth from
 * SURFACE (0 m) down to TD (totalDepth m), paired with a slim progress track
 * on viewports below `xl`.
 */
export function DepthRuler({ totalDepth = 800 }: { totalDepth?: number }) {
  const chipRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const p =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;
      const depth = Math.round(p * totalDepth);

      const chip = chipRef.current;
      if (chip) {
        const rail = chip.parentElement;
        if (rail) {
          const y = p * Math.max(0, rail.clientHeight - chip.offsetHeight);
          chip.style.transform = `translateY(${y.toFixed(1)}px)`;
        }
        const label = chip.querySelector("[data-depth]");
        if (label) label.textContent = `${depth} m`;
      }

      const fill = fillRef.current;
      if (fill) {
        fill.style.height = `${(p * 100).toFixed(2)}%`;
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [totalDepth]);

  return (
    <>
      {/* Well-log depth rail on xl+ viewports: starts below the sticky glass
          header capsule and uses logical start/end spacing so LTR and RTL
          both stay clear of the centered max-w-5xl content column. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-4 start-0 top-20 z-30 hidden w-16 select-none xl:block"
      >
        {/* Primary track rule & minor tick ladder */}
        <div className="absolute inset-y-0 end-0 border-e border-[var(--rule,rgba(245,158,11,0.22))]" />
        <div className="absolute inset-y-0 end-[13px] w-px bg-[var(--rule,rgba(245,158,11,0.22))]" />
        <div className="absolute inset-y-0 end-0 w-3.5 [background:repeating-linear-gradient(to_bottom,var(--rule,rgba(245,158,11,0.22))_0,var(--rule,rgba(245,158,11,0.22))_1px,transparent_1px,transparent_28px)]" />

        {/* Surface & Total Depth markers */}
        <span className="absolute end-5 top-6 origin-center font-mono text-[10px] font-medium tracking-[0.22em] text-amber-400/75 ltr:rotate-90 rtl:-rotate-90">
          SURFACE
        </span>
        <span className="absolute bottom-7 end-5 origin-center whitespace-nowrap font-mono text-[10px] font-medium tracking-[0.2em] text-emerald-400/75 ltr:rotate-90 rtl:-rotate-90">
          TD {totalDepth} m
        </span>

        {/* Live depth indicator chip */}
        <div className="absolute inset-y-4 end-1 w-14">
          <div
            ref={chipRef}
            className="tnum absolute start-0 top-0 inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-[#0d1117]/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.22)] backdrop-blur-md"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            <span data-depth>0 m</span>
          </div>
        </div>
      </div>

      {/* Slim progress edge for viewports below xl */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 start-0 z-30 w-[3px] bg-white/[0.06] xl:hidden"
      >
        <div
          ref={fillRef}
          className="w-full bg-gradient-to-b from-amber-500 via-emerald-400 to-cyan-400 shadow-[0_0_8px_rgba(245,158,11,0.45)]"
          style={{ height: "0%" }}
        />
      </div>
    </>
  );
}
