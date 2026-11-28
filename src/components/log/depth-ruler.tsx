"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronUp, Layers, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/site/providers";

const STATION_OFFSETS = [4, 26, 50, 74, 94];

function stationOffset(index: number, total: number): number {
  if (total === STATION_OFFSETS.length) {
    return STATION_OFFSETS[index] ?? 50;
  }
  if (total <= 1) return 50;
  return Math.round(4 + (index / (total - 1)) * 90);
}

/**
 * Interactive Petroleum Well-Log & Mobile Stack Depth Ruler.
 *
 * Bridges Production 1 & Production Equipment (from Surface Wellhead at 0 m
 * down to Reservoir Perforations at TD) with React Native / Mobile App layers:
 * - Desktop (`xl+`): fixed vertical well-log tubing rail along the start edge
 *   with a live depth chip, 5 interactive station nodes, and hover/focus
 *   dark-glass telemetry cards.
 * - Mobile & tablet (`< xl`): slim start-edge progress track plus a floating
 *   bottom-start capsule that opens an upward station sheet (clear of
 *   `BackToTop` at `bottom-6 end-6` in both LTR and RTL).
 */
export function DepthRuler({ totalDepth = 800 }: { totalDepth?: number }) {
  const { t } = useLocale();
  const ruler = t.depthRuler;
  const stations = ruler.stations;

  const [activeId, setActiveId] = useState<string>(() => stations[0]?.id ?? "top");
  const [mobileOpen, setMobileOpen] = useState(false);

  const chipRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const mobileDepthRef = useRef<HTMLSpanElement>(null);
  const mobileRootRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef(activeId);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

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

      const mobileDepth = mobileDepthRef.current;
      if (mobileDepth) {
        mobileDepth.textContent = `${depth} m`;
      }

      if (stations.length > 0) {
        let nextId = stations[0].id;
        const nearBottom =
          maxScroll > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 24;

        if (nearBottom) {
          nextId = stations[stations.length - 1].id;
        } else {
          const anchorY = window.innerHeight * 0.35;
          for (const station of stations) {
            const el = document.getElementById(station.sectionId);
            if (!el) continue;
            if (el.getBoundingClientRect().top <= anchorY) {
              nextId = station.id;
            }
          }
        }

        if (nextId !== activeIdRef.current) {
          activeIdRef.current = nextId;
          setActiveId(nextId);
        }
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
  }, [totalDepth, stations]);

  useEffect(() => {
    if (!mobileOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const root = mobileRootRef.current;
      if (root && !root.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const jumpToStation = useCallback((sectionId: string, id: string) => {
    setMobileOpen(false);
    activeIdRef.current = id;
    setActiveId(id);

    const el = document.getElementById(sectionId);
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  const activeStation =
    stations.find((station) => station.id === activeId) ?? stations[0];

  return (
    <>
      {/* Desktop well-log depth rail (xl+): container stays pointer-events-none
          so only interactive station buttons capture pointer events. */}
      <nav
        aria-label={ruler.title}
        className="pointer-events-none fixed bottom-4 start-0 top-20 z-30 hidden w-20 select-none xl:block"
      >
        {/* Decorative ruler ticks and continuous cyan/emerald -> amber tubing */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 end-0 border-e border-[var(--rule,rgba(245,158,11,0.22))]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 end-0 w-3 [background:repeating-linear-gradient(to_bottom,var(--rule,rgba(245,158,11,0.22))_0,var(--rule,rgba(245,158,11,0.22))_1px,transparent_1px,transparent_28px)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-3 end-3.5 w-0.5 rounded-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-amber-500 opacity-85 shadow-[0_0_10px_rgba(34,211,238,0.25)]"
        />

        {/* Surface & Reservoir markers */}
        <span
          aria-hidden="true"
          className="absolute end-[24px] top-6 origin-center whitespace-nowrap font-mono text-[9px] font-medium tracking-[0.2em] text-cyan-300/75 ltr:rotate-90 rtl:-rotate-90"
        >
          {ruler.surfaceLabel}
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-7 end-[24px] origin-center whitespace-nowrap font-mono text-[9px] font-medium tracking-[0.18em] text-amber-400/80 ltr:rotate-90 rtl:-rotate-90"
        >
          {ruler.reservoirLabel}
        </span>

        {/* Live depth indicator chip */}
        <div
          aria-hidden="true"
          className="absolute inset-y-4 start-1 w-12"
        >
          <div
            ref={chipRef}
            className="tnum absolute start-0 top-0 inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-[#0d1117]/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide text-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.22)] backdrop-blur-md"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            <span data-depth>0 m</span>
          </div>
        </div>

        {/* Interactive station nodes along the tubing line */}
        <div className="absolute inset-y-3 end-[1px] w-7">
          {stations.map((station, index) => {
            const isActive = station.id === activeId;
            const topPct = stationOffset(index, stations.length);
            const isFirst = index === 0;
            const isLast = index === stations.length - 1;

            return (
              <div
                key={station.id}
                style={{ top: `${topPct}%` }}
                className="absolute end-0 -translate-y-1/2"
              >
                <button
                  type="button"
                  onClick={() => jumpToStation(station.sectionId, station.id)}
                  aria-current={isActive ? "location" : undefined}
                  aria-label={`${station.depth} m — ${station.petrolTitle} (${station.mobileLayer})`}
                  className="group peer pointer-events-auto relative flex size-7 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <span
                    className={cn(
                      "block rounded-full border transition-all duration-200 motion-reduce:transition-none",
                      isActive
                        ? "size-3.5 border-amber-400 bg-amber-400/25 ring-4 ring-emerald-400/25 shadow-[0_0_14px_rgba(245,158,11,0.65)]"
                        : "size-2.5 border-white/35 bg-[#07090d] group-hover:scale-125 group-hover:border-cyan-300 group-hover:bg-cyan-400/20 group-focus-visible:scale-125 group-focus-visible:border-cyan-300",
                    )}
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute size-1.5 rounded-full bg-emerald-300"
                    />
                  )}
                </button>

                {/* Hover / focus-visible dark-glass telemetry card */}
                <div
                  role="tooltip"
                  className={cn(
                    "pointer-events-none invisible absolute start-full ms-2 w-64 rounded-xl border border-white/15 bg-[#0d1117]/95 p-3 text-start opacity-0 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-all duration-200 motion-reduce:transition-none",
                    "ltr:-translate-x-1 rtl:translate-x-1 peer-hover:visible peer-hover:translate-x-0 peer-hover:opacity-100 peer-focus-visible:visible peer-focus-visible:translate-x-0 peer-focus-visible:opacity-100",
                    isFirst
                      ? "top-0"
                      : isLast
                        ? "bottom-0"
                        : "top-1/2 -translate-y-1/2",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="tnum inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isActive ? "bg-emerald-400" : "bg-amber-400/80",
                        )}
                      />
                      {station.depth} m
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {ruler.jumpLabel}
                    </span>
                  </div>

                  <div className="mt-2">
                    <p className="font-mono text-[10px] font-medium uppercase tracking-wider text-amber-400/90">
                      {ruler.petrolTag}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-foreground">
                      {station.petrolTitle}
                    </p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {station.petrolNote}
                    </p>
                  </div>

                  <div className="mt-2.5 border-t border-white/10 pt-2">
                    <p className="flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-wider text-cyan-300/90">
                      <Smartphone className="size-3 shrink-0 text-emerald-400" aria-hidden="true" />
                      {ruler.mobileTag}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-emerald-200/90">
                      {station.mobileLayer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </nav>

      {/* Slim progress edge for viewports below xl */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 start-0 z-30 w-[3px] bg-white/[0.06] xl:hidden"
      >
        <div
          ref={fillRef}
          className="w-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.45)]"
          style={{ height: "0%" }}
        />
      </div>

      {/* Floating mobile & tablet depth capsule (< xl), placed on start-4 so it
          never collides with BackToTop (bottom-6 end-6) in LTR or RTL. */}
      <div
        ref={mobileRootRef}
        className="fixed bottom-6 start-4 z-[70] xl:hidden"
      >
        {mobileOpen && (
          <div
            id="depth-ruler-mobile-sheet"
            role="dialog"
            aria-label={ruler.title}
            className="absolute bottom-full start-0 mb-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/15 bg-[#0d1117]/95 p-2 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {ruler.title}
              </span>
              <span className="tnum font-mono text-[10px] text-amber-400/80">
                0 – {totalDepth} m
              </span>
            </div>

            <ul className="mt-1 space-y-1">
              {stations.map((station) => {
                const isActive = station.id === activeId;
                return (
                  <li key={station.id}>
                    <button
                      type="button"
                      onClick={() => jumpToStation(station.sectionId, station.id)}
                      aria-current={isActive ? "location" : undefined}
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border px-2.5 py-2 text-start transition-colors duration-150 motion-reduce:transition-none",
                        isActive
                          ? "border-amber-500/40 bg-amber-500/12"
                          : "border-transparent hover:border-white/10 hover:bg-white/[0.04]",
                      )}
                    >
                      <span
                        className={cn(
                          "tnum mt-0.5 shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          isActive
                            ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                            : "border-white/10 bg-white/[0.04] text-muted-foreground",
                        )}
                      >
                        {station.depth} m
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-foreground">
                          {station.petrolTitle}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-cyan-300/85">
                          {station.mobileLayer}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="depth-ruler-mobile-sheet"
          aria-label={`${ruler.title}: ${activeStation?.petrolTitle ?? ""}`}
          className="press flex items-center gap-2 rounded-full border border-white/15 bg-[#0d1117]/90 px-2.5 py-1.5 text-xs shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-colors hover:border-amber-500/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
        >
          <span
            ref={mobileDepthRef}
            data-mobile-depth
            className="tnum inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300"
          >
            0 m
          </span>
          <span className="max-w-[130px] truncate text-xs font-medium text-foreground sm:max-w-[180px]">
            {activeStation?.petrolTitle ?? ruler.title}
          </span>
          <span className="inline-flex items-center gap-0.5 text-emerald-400">
            <Layers className="size-3.5" aria-hidden="true" />
            <ChevronUp
              className={cn(
                "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                mobileOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </span>
        </button>
      </div>
    </>
  );
}
