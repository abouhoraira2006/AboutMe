"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronUp, Code2, Flame, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/site/providers";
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

function cardVerticalClass(index: number): string {
  if (index <= 0) return "top-12";
  if (index === 1) return "top-[24%] -translate-y-1/2";
  if (index === 2) return "top-[48%] -translate-y-1/2";
  if (index === 3) return "top-[70%] -translate-y-1/2";
  return "bottom-4";
}

/**
 * Dedicated 280px Hassi Messaoud Wellbore & Depth Ruler Corridor (`xl+`) +
 * compact mobile quick-jump pill (`< xl`).
 *
 * - Desktop (`xl+`): fixed `start-0 w-[280px]` corridor (LTR & RTL safe via
 *   logical CSS) housing the `w-16` depth ruler (`0 m`..`3,400 m`), the
 *   `<WellboreSchematic />` completion diagram, and an inline dark-glass
 *   station card (`w-[186px]`) that appears beside the active station inside
 *   the corridor and auto-transitions as you scroll past each zone.
 * - Mobile (`< xl`): 3px gradient progress edge + compact bottom-start pill
 *   (`1,750 m · 235 bar`) toggling the 5-station quick-jump sheet on tap.
 */
export function DepthRuler({ totalDepth = 3400 }: { totalDepth?: number }) {
  const { locale, t } = useLocale();
  const ruler = t.depthRuler;
  const stations = ruler.stations;
  const resolvedTotalDepth =
    Math.max(totalDepth, stations[stations.length - 1]?.depth ?? 0) || 3400;

  const fieldLabel =
    (ruler as { fieldLabel?: string }).fieldLabel ??
    (locale === "ar"
      ? "حاسي مسعود · مكمن الكامبري Ra"
      : "Hassi Messaoud · Cambrian Ra");

  const [activeId, setActiveId] = useState<string>(
    () => stations[0]?.id ?? "top",
  );
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const chipRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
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
          setDismissedId(null);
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
  }, [resolvedTotalDepth, stations]);

  useEffect(() => {
    if (!switcherOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const root = mobileRootRef.current;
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
    setDismissedId(null);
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

  const activeIndex = Math.max(
    0,
    stations.findIndex((station) => station.id === activeId),
  );
  const activeStation = stations[activeIndex] ?? stations[0];

  const previewIndex = previewId
    ? stations.findIndex((station) => station.id === previewId)
    : -1;
  const displayIndex = previewIndex >= 0 ? previewIndex : activeIndex;
  const displayStation = stations[displayIndex] ?? activeStation;
  const isCardOpen =
    Boolean(displayStation) &&
    (previewId !== null || dismissedId !== displayStation?.id);

  return (
    <>
      {/* ====================================================================
          DESKTOP 280px WELLBORE & DEPTH RULER CORRIDOR (xl+)
         ==================================================================== */}
      <aside
        aria-label={ruler.title}
        className="fixed bottom-0 start-0 top-0 z-30 hidden w-[280px] select-none border-e border-white/[0.06] bg-[#07090d]/45 backdrop-blur-sm xl:block"
      >
        {/* Left/start strip (w-16): Depth Ruler (0 m .. 3,400 m) */}
        <nav
          aria-label={ruler.title}
          className="absolute inset-y-0 start-0 w-16 border-e border-white/[0.05]"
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

        {/* Right/end wellbore schematic column + auto-appearing inline station card */}
        <div className="absolute inset-y-0 start-16 end-0">
          <WellboreSchematic
            activeIndex={displayIndex}
            labels={t.wellbore}
            onSelectStation={(idx) => {
              const target = stations[idx];
              if (target) jumpToStation(target.sectionId, target.id);
            }}
          />

          {/* Auto-appearing Inline Station Card (w-[186px] strictly inside 280px corridor) */}
          {displayStation && (
            <section
              aria-label={`${formatDepth(displayStation.depth)} m — ${displayStation.petrolTitle}`}
              aria-hidden={!isCardOpen}
              className={cn(
                "absolute end-2 z-20 w-[186px] rounded-xl border border-amber-400/35 bg-[#0a0e15]/92 p-2.5 text-start shadow-[0_14px_32px_-8px_rgba(0,0,0,0.88),0_0_18px_rgba(245,158,11,0.14)] backdrop-blur-md transition-all duration-300 motion-reduce:transition-none",
                cardVerticalClass(displayIndex),
                isCardOpen
                  ? "pointer-events-auto translate-x-0 scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0",
              )}
            >
              {/* Depth + Pressure + close button */}
              <div className="flex items-center justify-between gap-1 border-b border-white/10 pb-1.5">
                <span className="tnum whitespace-nowrap font-mono text-[10px] font-semibold text-amber-300">
                  {formatDepth(displayStation.depth)} m ·{" "}
                  <span className="text-cyan-200">{displayStation.pressure}</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewId(null);
                    setDismissedId(displayStation.id);
                  }}
                  tabIndex={isCardOpen ? 0 : -1}
                  aria-label={ruler.collapseLabel}
                  title={ruler.collapseLabel}
                  className="inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </div>

              {/* Field context & live status */}
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="truncate font-mono text-[8.5px] text-muted-foreground">
                  {fieldLabel}
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[8.5px] text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {ruler.statusFlowing}
                </span>
              </div>

              {/* Petroleum Production Track */}
              <div className="mt-1.5 rounded-lg border border-amber-500/20 bg-amber-500/[0.07] px-2 py-1.5">
                <p className="flex items-center gap-1 font-mono text-[8.5px] font-semibold uppercase tracking-wider text-amber-400">
                  <Flame className="size-2.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{ruler.petrolTag}</span>
                </p>
                <p className="mt-0.5 text-[11px] font-semibold leading-tight text-foreground">
                  {displayStation.petrolTitle}
                </p>
                <p className="mt-0.5 text-[9.5px] leading-snug text-muted-foreground">
                  {displayStation.petrolNote}
                </p>
              </div>

              {/* Software Engineering Track */}
              <div className="mt-1.5 rounded-lg border border-cyan-400/20 bg-emerald-500/[0.06] px-2 py-1.5">
                <p className="flex items-center gap-1 font-mono text-[8.5px] font-semibold uppercase tracking-wider text-cyan-300">
                  <Code2
                    className="size-2.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span className="truncate">{ruler.softwareTag}</span>
                </p>
                <p className="mt-0.5 font-mono text-[10px] font-medium leading-tight text-emerald-200/95">
                  {displayStation.softwareTitle}
                </p>
              </div>
            </section>
          )}
        </div>
      </aside>

      {/* ====================================================================
          MOBILE (< xl): Slim 3px gradient progress track + unobtrusive pill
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

      <div
        ref={mobileRootRef}
        className="fixed bottom-5 start-4 z-[70] xl:hidden"
      >
        {switcherOpen && (
          <div
            id="depth-ruler-station-sheet"
            role="dialog"
            aria-label={ruler.title}
            className="absolute bottom-full start-0 mb-2 w-[min(21rem,calc(100vw-2rem))] rounded-2xl border border-white/15 bg-[#0d1117]/95 p-2 shadow-[0_20px_48px_-12px_rgba(0,0,0,0.88)] backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <div className="min-w-0">
                <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {ruler.title}
                </p>
                <p className="truncate font-mono text-[9.5px] text-cyan-300/80">
                  {fieldLabel}
                </p>
              </div>
              <span className="tnum shrink-0 whitespace-nowrap font-mono text-[10px] text-amber-400/90">
                0 – {formatDepth(resolvedTotalDepth)} m
              </span>
            </div>

            <ul className="mt-1 space-y-1">
              {stations.map((station) => {
                const isActive = station.id === activeId;
                return (
                  <li key={station.id}>
                    <button
                      type="button"
                      onClick={() =>
                        jumpToStation(station.sectionId, station.id)
                      }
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
                        {formatDepth(station.depth)} m
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-foreground">
                            {station.petrolTitle}
                          </span>
                          <span className="tnum shrink-0 whitespace-nowrap font-mono text-[10px] text-amber-300/85">
                            {station.pressure}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-[10.5px] text-muted-foreground">
                          {station.petrolNote}
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-emerald-300/85">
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

        {activeStation && (
          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            aria-expanded={switcherOpen}
            aria-controls="depth-ruler-station-sheet"
            aria-label={`${ruler.jumpLabel}: ${formatDepth(activeStation.depth)} m · ${activeStation.pressure}`}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-[#0d1117]/92 px-3 py-1.5 font-mono text-[11px] font-semibold text-amber-300 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.85)] backdrop-blur-xl transition-colors hover:border-amber-400/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 motion-reduce:transition-none"
          >
            <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
            </span>
            <span className="tnum whitespace-nowrap">
              {formatDepth(activeStation.depth)} m ·{" "}
              <span className="text-cyan-200">{activeStation.pressure}</span>
            </span>
            <ChevronUp
              className={cn(
                "size-3.5 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none",
                switcherOpen && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
    </>
  );
}
