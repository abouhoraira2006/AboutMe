"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Code2, Flame, Layers, Minimize2 } from "lucide-react";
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
 * Interactive Petroleum Production & Software Engineering Depth Ruler + Auto-Telemetry HUD.
 *
 * - Desktop (`xl+`): fixed vertical well-log tubing rail (`w-20`) along the start edge
 *   with clear `SURFACE` and `TD 800 m` headers outside an `inset-y-12` chip travel track,
 *   5 interactive station nodes with compact `whitespace-nowrap` depth tags, and
 *   hover/focus preview routed to the bottom-corner HUD card (never overlapping body text).
 * - Auto-Telemetry HUD (`bottom-5 start-4` on `< xl`, `bottom-5 start-24` on `xl+`):
 *   automatically updates and stays visible as the visitor scrolls through each zone,
 *   displaying live depth, station pressure, flowing status, and dual Petroleum / Software
 *   tracks, with collapse-to-pill and 5-station quick-jump switcher controls.
 */
export function DepthRuler({ totalDepth = 800 }: { totalDepth?: number }) {
  const { t } = useLocale();
  const ruler = t.depthRuler;
  const stations = ruler.stations;

  const [activeId, setActiveId] = useState<string>(() => stations[0]?.id ?? "top");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [stationPulse, setStationPulse] = useState(false);

  const chipRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const hudDepthRef = useRef<HTMLSpanElement>(null);
  const hudRootRef = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef(activeId);
  const previewIdRef = useRef<string | null>(previewId);
  const liveDepthRef = useRef(0);
  const pulseTimerRef = useRef<number | null>(null);

  const triggerStationPulse = useCallback(() => {
    setStationPulse(true);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      pulseTimerRef.current = null;
      setStationPulse(false);
    }, 650);
  }, []);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    previewIdRef.current = previewId;
  }, [previewId]);

  useEffect(() => {
    const hudDepth = hudDepthRef.current;
    if (!hudDepth) return;
    if (previewId) {
      const previewStation = stations.find((s) => s.id === previewId);
      if (previewStation) {
        hudDepth.textContent = `${previewStation.depth} m`;
        return;
      }
    }
    hudDepth.textContent = `${liveDepthRef.current} m`;
  }, [previewId, collapsed, stations]);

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
      liveDepthRef.current = depth;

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

      const hudDepth = hudDepthRef.current;
      if (hudDepth && !previewIdRef.current) {
        hudDepth.textContent = `${depth} m`;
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
          triggerStationPulse();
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
  }, [totalDepth, stations, triggerStationPulse]);

  useEffect(() => {
    if (!switcherOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const root = hudRootRef.current;
      if (root && !root.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSwitcherOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [switcherOpen]);

  const jumpToStation = useCallback((sectionId: string, id: string) => {
    setSwitcherOpen(false);
    setPreviewId(null);
    if (id !== activeIdRef.current) {
      activeIdRef.current = id;
      setActiveId(id);
      triggerStationPulse();
    }

    const el = document.getElementById(sectionId);
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [triggerStationPulse]);

  const activeStation =
    stations.find((station) => station.id === activeId) ?? stations[0];
  const displayStation =
    (previewId ? stations.find((station) => station.id === previewId) : undefined) ??
    activeStation;

  return (
    <>
      {/* Desktop well-log depth rail (xl+): container stays pointer-events-none
          so only interactive station buttons capture pointer events. */}
      <nav
        aria-label={ruler.title}
        className="pointer-events-none fixed bottom-4 start-0 top-20 z-30 hidden w-20 select-none xl:block"
      >
        {/* Top & bottom header markers sit outside the inset-y-12 chip travel
            track so 0 m never overlaps SURFACE and 800 m never overlaps TD 800 m. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-1 top-1.5 flex items-center justify-center rounded-md border border-cyan-400/20 bg-[#0d1117]/80 px-1 py-1"
        >
          <span className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-cyan-300/85">
            {ruler.surfaceLabel}
          </span>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-x-1 bottom-1.5 flex items-center justify-center rounded-md border border-amber-500/20 bg-[#0d1117]/80 px-1 py-1"
        >
          <span className="whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-400/90">
            {ruler.reservoirLabel}
          </span>
        </div>

        {/* Decorative ruler ticks and continuous cyan/emerald -> amber tubing */}
        <div
          aria-hidden="true"
          className="absolute inset-y-12 end-0 border-e border-[var(--rule,rgba(245,158,11,0.22))]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-12 end-0 w-2.5 [background:repeating-linear-gradient(to_bottom,var(--rule,rgba(245,158,11,0.22))_0,var(--rule,rgba(245,158,11,0.22))_1px,transparent_1px,transparent_24px)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-12 end-[26px] w-0.5 rounded-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-amber-500 opacity-85 shadow-[0_0_10px_rgba(34,211,238,0.25)]"
        />

        {/* Live sliding depth readout chip (inset-y-12 clears top/bottom headers) */}
        <div
          aria-hidden="true"
          className="absolute inset-y-12 end-7 start-0.5"
        >
          <div
            ref={chipRef}
            className="tnum absolute start-0 top-0 inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/45 bg-[#0d1117]/92 px-1 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.22)] backdrop-blur-md"
          >
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
            <span data-depth className="whitespace-nowrap">
              0 m
            </span>
          </div>
        </div>

        {/* Interactive station nodes along the tubing line with compact end-side depth tags */}
        <div className="absolute inset-y-12 end-0 w-9">
          {stations.map((station, index) => {
            const isActive = station.id === activeId;
            const isPreviewed = station.id === previewId;
            const topPct = stationOffset(index, stations.length);

            return (
              <div
                key={station.id}
                style={{ top: `${topPct}%` }}
                className="absolute inset-x-0 flex -translate-y-1/2 items-center justify-between"
              >
                <button
                  type="button"
                  onClick={() => jumpToStation(station.sectionId, station.id)}
                  onMouseEnter={() => setPreviewId(station.id)}
                  onMouseLeave={() =>
                    setPreviewId((current) => (current === station.id ? null : current))
                  }
                  onFocus={() => setPreviewId(station.id)}
                  onBlur={() =>
                    setPreviewId((current) => (current === station.id ? null : current))
                  }
                  aria-current={isActive ? "location" : undefined}
                  aria-label={`${station.depth} m — ${station.petrolTitle} (${station.softwareTitle})`}
                  className="group pointer-events-auto relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <span
                    className={cn(
                      "block rounded-full border transition-all duration-200 motion-reduce:transition-none",
                      isActive || isPreviewed
                        ? "size-3 border-amber-400 bg-amber-400/25 ring-3 ring-emerald-400/25 shadow-[0_0_12px_rgba(245,158,11,0.65)]"
                        : "size-2 border-white/40 bg-[#07090d] group-hover:scale-125 group-hover:border-cyan-300 group-hover:bg-cyan-400/20 group-focus-visible:scale-125 group-focus-visible:border-cyan-300",
                    )}
                  />
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute size-1 rounded-full bg-emerald-300"
                    />
                  )}
                </button>

                <span
                  aria-hidden="true"
                  className={cn(
                    "tnum pe-0.5 whitespace-nowrap font-mono text-[8.5px] leading-none transition-colors duration-200 motion-reduce:transition-none",
                    isActive || isPreviewed
                      ? "font-semibold text-amber-300"
                      : "text-muted-foreground/75",
                  )}
                >
                  {station.depth}m
                </span>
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

      {/* Auto-Telemetry HUD Card: fixed in bottom-start corner, cleanly opposite
          BackToTop (bottom-6 end-6 z-[80]) and clear of max-w-5xl body copy. */}
      <div
        ref={hudRootRef}
        className="fixed bottom-5 start-4 z-[70] xl:start-24"
      >
        {switcherOpen && (
          <div
            id="depth-ruler-station-sheet"
            role="dialog"
            aria-label={ruler.title}
            className="absolute bottom-full start-0 mb-2 w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-white/15 bg-[#0d1117]/95 p-2 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.88)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {ruler.title}
              </span>
              <span className="tnum whitespace-nowrap font-mono text-[10px] text-amber-400/85">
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
                        "flex w-full cursor-pointer items-start gap-2.5 rounded-xl border px-2.5 py-2 text-start transition-colors duration-150 motion-reduce:transition-none",
                        isActive
                          ? "border-amber-500/45 bg-amber-500/12"
                          : "border-transparent hover:border-white/10 hover:bg-white/[0.04]",
                      )}
                    >
                      <span
                        className={cn(
                          "tnum mt-0.5 shrink-0 whitespace-nowrap rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          isActive
                            ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                            : "border-white/10 bg-white/[0.04] text-muted-foreground",
                        )}
                      >
                        {station.depth} m
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {station.petrolTitle}
                          </span>
                          <span className="tnum shrink-0 whitespace-nowrap font-mono text-[10px] text-amber-300/80">
                            {station.pressure}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-cyan-300/85">
                          {station.softwareTitle}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {collapsed ? (
          <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0d1117]/92 p-1 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label={ruler.expandLabel}
              title={ruler.expandLabel}
              className="flex max-w-[calc(100vw-8.5rem)] cursor-pointer items-center gap-2 rounded-full px-2 py-1 text-start transition-colors hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
            >
              <span
                ref={hudDepthRef}
                data-hud-depth
                className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300"
              >
                0 m
              </span>
              <span className="truncate text-xs font-medium text-foreground">
                {displayStation?.petrolTitle ?? ruler.title}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSwitcherOpen((prev) => !prev)}
              aria-expanded={switcherOpen}
              aria-controls="depth-ruler-station-sheet"
              aria-label={ruler.jumpLabel}
              title={ruler.jumpLabel}
              className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-emerald-400 transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
            >
              <ChevronUp
                className={cn(
                  "size-3.5 transition-transform duration-200 motion-reduce:transition-none",
                  switcherOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : (
          <section
            aria-label={ruler.title}
            className={cn(
              "w-[min(21.5rem,calc(100vw-5.5rem))] sm:w-[22.5rem] rounded-2xl border bg-[#0d1117]/92 p-3 text-start backdrop-blur-xl transition-[border-color,box-shadow] duration-500 motion-reduce:transition-none",
              stationPulse || previewId
                ? "border-amber-400/50 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.88),0_0_24px_rgba(245,158,11,0.22)]"
                : "border-white/15 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)]",
            )}
          >
            {/* Top bar: live depth, pressure, flowing status dot, switcher & collapse */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 pb-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <span
                  ref={hudDepthRef}
                  data-hud-depth
                  className="tnum inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-amber-300"
                >
                  0 m
                </span>

                {displayStation && (
                  <span
                    title={ruler.pressureLabel}
                    aria-label={`${ruler.pressureLabel}: ${displayStation.pressure}`}
                    className="tnum inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] font-medium text-cyan-200"
                  >
                    {displayStation.pressure}
                  </span>
                )}

                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-emerald-400/25 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-emerald-300">
                  <span className="relative flex size-1.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
                  </span>
                  {ruler.statusFlowing}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSwitcherOpen((prev) => !prev)}
                  aria-expanded={switcherOpen}
                  aria-controls="depth-ruler-station-sheet"
                  aria-label={ruler.jumpLabel}
                  title={ruler.jumpLabel}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors hover:border-cyan-400/40 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
                >
                  {switcherOpen ? (
                    <ChevronDown className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Layers className="size-3.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false);
                    setCollapsed(true);
                  }}
                  aria-label={ruler.collapseLabel}
                  title={ruler.collapseLabel}
                  className="inline-flex size-6 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors hover:border-amber-400/40 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
                >
                  <Minimize2 className="size-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Dual Petroleum & Software tracks */}
            {displayStation && (
              <div className="mt-2 space-y-2">
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] px-2.5 py-2">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                    <Flame className="size-3 shrink-0" aria-hidden="true" />
                    <span>{ruler.petrolTag}</span>
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-foreground">
                    {displayStation.petrolTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    {displayStation.petrolNote}
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-400/20 bg-emerald-500/[0.06] px-2.5 py-1.5">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    <Code2 className="size-3 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span>{ruler.softwareTag}</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] font-medium text-emerald-200/95">
                    {displayStation.softwareTitle}
                  </p>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
