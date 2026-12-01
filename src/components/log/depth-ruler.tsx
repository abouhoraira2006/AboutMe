"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale, type WellMode } from "@/components/site/providers";
import { WellboreSchematic } from "@/components/log/wellbore-schematic";

const STATION_OFFSETS = [6, 24, 48, 70, 90];

function stationOffset(index: number, total: number): number {
  if (total === STATION_OFFSETS.length) {
    return STATION_OFFSETS[index] ?? 50;
  }
  if (total <= 1) return 50;
  return Math.round(6 + (index / (total - 1)) * 84);
}

function formatDepth(depth: number): string {
  return depth.toLocaleString("en-US");
}

/**
 * Unobstructed Hassi Messaoud Depth Ruler & Wellbore Corridor (`wellMode === "side"`
 * on `xl+`) + slim `3px` scroll progress edge (`"backdrop"` on all viewports,
 * `"side"` on `< xl`). Returns `null` when `wellMode === "hidden"`.
 *
 * All overlapping inline cards and mobile floating pills have been removed so
 * telemetry lives solely in the 1-line Top Telemetry Strip under the Header.
 */
export function DepthRuler({ totalDepth = 3400 }: { totalDepth?: number }) {
  const { t, locale, wellMode, setWellMode } = useLocale();

  const ruler = t.depthRuler;
  const stations = ruler.stations;
  const resolvedTotalDepth =
    Math.max(totalDepth, stations[stations.length - 1]?.depth ?? 0) || 3400;

  const [activeId, setActiveId] = useState<string>(
    () => stations[0]?.id ?? "top",
  );
  const [previewId, setPreviewId] = useState<string | null>(null);

  const chipRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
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
      const depth = Math.round(p * resolvedTotalDepth);

      const chip = chipRef.current;
      if (chip) {
        const rail = chip.parentElement;
        if (rail) {
          const y = p * Math.max(0, rail.clientHeight - chip.offsetHeight);
          chip.style.transform = `translateY(${y.toFixed(1)}px)`;
        }
        const label = chip.querySelector("[data-depth]");
        if (label) label.textContent = `${formatDepth(depth)} m`;
      }

      const fill = fillRef.current;
      if (fill) {
        fill.style.height = `${(p * 100).toFixed(2)}%`;
      }

      if (stations.length > 0) {
        let nextId = stations[0].id;
        const nearBottom =
          maxScroll > 0 &&
          window.scrollY + window.innerHeight >= doc.scrollHeight - 24;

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
  }, [resolvedTotalDepth, stations, wellMode]);

  const jumpToStation = useCallback((sectionId: string, id: string) => {
    setPreviewId(null);
    if (id !== activeIdRef.current) {
      activeIdRef.current = id;
      setActiveId(id);
    }

    const el = document.getElementById(sectionId);
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, []);

  if (wellMode === "backdrop") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 start-0 z-30 w-[3px] bg-white/[0.06]"
      >
        <div
          ref={fillRef}
          className="w-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.45)]"
          style={{ height: "0%" }}
        />
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    stations.findIndex((station) => station.id === activeId),
  );
  const previewIndex = previewId
    ? stations.findIndex((station) => station.id === previewId)
    : -1;
  const displayIndex = previewIndex >= 0 ? previewIndex : activeIndex;

  return (
    <>
      {/* ====================================================================
          DESKTOP 280px UNOBSTRUCTED WELLBORE & DEPTH RULER CORRIDOR (xl+)
         ==================================================================== */}
      <aside
        aria-label={ruler.title}
        className="fixed bottom-0 start-0 top-0 z-30 hidden w-[280px] select-none border-e border-white/[0.06] bg-[#07090d]/45 backdrop-blur-sm xl:block"
      >
        {/* Dedicated top bar for the Side Corridor so Return button never overlaps X-mas Tree */}
        <div className="absolute inset-x-0 top-0 z-20 flex h-11 items-center justify-between border-b border-white/[0.06] bg-[#07090d]/80 px-2.5">
          <span className="truncate font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-cyan-300/85">
            {ruler.surfaceLabel} · {ruler.reservoirLabel}
          </span>
          <button
            type="button"
            onClick={() => setWellMode("backdrop")}
            aria-label={locale === "ar" ? "إرجاع البئر للوسط" : "Return well to center"}
            title={locale === "ar" ? "إرجاع البئر للوسط" : "Return to center"}
            className="press inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.18)] transition-colors hover:border-amber-400/60 hover:bg-amber-500/20"
          >
            <Minimize2 className="size-3 shrink-0" aria-hidden />
            <span>{locale === "ar" ? "إرجاع" : "Center"}</span>
          </button>
        </div>

        {/* Left/start strip (w-16): Depth Ruler (0 m .. 3,400 m) */}
        <nav
          aria-label={ruler.title}
          className="absolute bottom-0 start-0 top-11 w-16 border-e border-white/[0.05]"
        >
          {/* SURFACE (top-3) & TD 3,400 m (bottom-3) safely outside inset-y-12 track */}
          <div
            aria-hidden="true"
            className="absolute inset-x-1 top-3 flex items-center justify-center rounded-md border border-cyan-400/20 bg-[#0d1117]/85 px-1 py-1"
          >
            <span className="whitespace-nowrap font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] text-cyan-300/90">
              {ruler.surfaceLabel}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-x-1 bottom-3 flex items-center justify-center rounded-md border border-amber-500/25 bg-[#0d1117]/85 px-1 py-1"
          >
            <span className="tnum whitespace-nowrap font-mono text-[8.5px] font-semibold tracking-tight text-amber-400/90">
              {ruler.reservoirLabel}
            </span>
          </div>

          {/* Ruler scale ticks & continuous depth wire */}
          <div
            aria-hidden="true"
            className="absolute inset-y-12 end-0 w-2 [background:repeating-linear-gradient(to_bottom,var(--rule,rgba(245,158,11,0.22))_0,var(--rule,rgba(245,158,11,0.22))_1px,transparent_1px,transparent_22px)]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-12 end-[22px] w-0.5 rounded-full bg-gradient-to-b from-cyan-400 via-emerald-400 to-amber-500 opacity-85 shadow-[0_0_10px_rgba(34,211,238,0.25)]"
          />

          {/* Live sliding depth readout chip (inset-y-12 clears SURFACE & TD) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-12 end-[26px] start-0.5"
          >
            <div
              ref={chipRef}
              className="tnum absolute start-0 top-0 inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/45 bg-[#0d1117]/95 px-1 py-0.5 font-mono text-[9px] font-semibold tracking-tight text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.22)]"
            >
              <span className="size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.85)]" />
              <span data-depth className="whitespace-nowrap">
                0 m
              </span>
            </div>
          </div>

          {/* 5 interactive station nodes */}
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
                      setPreviewId((current) =>
                        current === station.id ? null : current,
                      )
                    }
                    onFocus={() => setPreviewId(station.id)}
                    onBlur={() =>
                      setPreviewId((current) =>
                        current === station.id ? null : current,
                      )
                    }
                    aria-current={isActive ? "location" : undefined}
                    aria-label={`${formatDepth(station.depth)} m — ${station.petrolTitle} (${station.softwareTitle})`}
                    className="group relative flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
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
                      "tnum pe-0.5 whitespace-nowrap font-mono text-[8px] leading-none transition-colors duration-200 motion-reduce:transition-none",
                      isActive || isPreviewed
                        ? "font-semibold text-amber-300"
                        : "text-muted-foreground/75",
                    )}
                  >
                    {formatDepth(station.depth)}m
                  </span>
                </div>
              );
            })}
          </div>
        </nav>

        {/* Right/end wellbore schematic column */}
        <div className="absolute bottom-0 end-0 start-16 top-11">
          <WellboreSchematic
            variant="corridor"
            activeIndex={displayIndex}
            labels={t.wellbore}
            onSelectStation={(idx) => {
              const target = stations[idx];
              if (target) jumpToStation(target.sectionId, target.id);
            }}
          />
        </div>
      </aside>

      {/* ====================================================================
          MOBILE (< xl): Slim 3px gradient progress edge
         ==================================================================== */}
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
    </>
  );
}
