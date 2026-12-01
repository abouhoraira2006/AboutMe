"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useLocale } from "./providers";
import { LangSwitcher } from "./lang-switcher";

function formatDepth(depth: number): string {
  return depth.toLocaleString("en-US");
}

export function Header() {
  const { t, wellMode, setWellMode } = useLocale();
  const stations = t.depthRuler.stations;
  const [active, setActive] = useState("");
  const [activeStationId, setActiveStationId] = useState<string>(
    () => stations[0]?.id ?? "top",
  );
  const activeStationIdRef = useRef(activeStationId);

  useEffect(() => {
    activeStationIdRef.current = activeStationId;
  }, [activeStationId]);

  const links = [
    { href: "#about", label: t.nav.about },
    { href: "#projects", label: t.nav.projects },
    { href: "#skills", label: t.nav.skills },
    { href: "#contact", label: t.nav.contact },
  ];

  /* Scrollspy: highlights the nav link of the section crossing the middle
     band of the viewport. */
  useEffect(() => {
    const sections = links
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [t]);

  /* Track the active Hassi Messaoud station for the 1-line telemetry strip. */
  useEffect(() => {
    if (stations.length === 0) return;
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const nearBottom =
        maxScroll > 0 &&
        window.scrollY + window.innerHeight >= doc.scrollHeight - 24;

      let nextId = stations[0].id;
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

      if (nextId !== activeStationIdRef.current) {
        activeStationIdRef.current = nextId;
        setActiveStationId(nextId);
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
  }, [stations]);

  const jumpToStation = useCallback((sectionId: string, id: string) => {
    if (id !== activeStationIdRef.current) {
      activeStationIdRef.current = id;
      setActiveStationId(id);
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

  const activeStation =
    stations.find((station) => station.id === activeStationId) ?? stations[0];

  return (
    <header className="well-header-shift pointer-events-none sticky top-0 z-50 px-3 pt-3 transition-[padding] duration-300 sm:px-4 sm:pt-4">
      {/* Floating obsidian glass capsule: permanent Liquid Glass showcase
          with emerald/cyan & amber-gold engineering accents and active
          scrollspy highlight. */}
      <div
        className="entrance lg pointer-events-auto relative mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 rounded-full ps-4 pe-2 sm:max-w-3xl sm:ps-5"
        style={{ "--enter-d": "0ms", "--enter-y": "10px" } as React.CSSProperties}
      >
        <a
          href="#top"
          className="press group flex shrink-0 items-center gap-2 rounded-full py-1"
          aria-label={`${t.brand}, ${t.hud.top}`}
        >
          <span
            aria-hidden
            className="size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.75)] transition-transform duration-300 group-hover:scale-125"
          />
          <span className="font-display text-[15px] font-bold tracking-tight text-foreground">
            {t.brand}
          </span>
          <span
            aria-hidden
            dir="ltr"
            className="hidden font-mono text-[11px] font-medium text-amber-400/80 sm:inline"
          >
            ~/dev
          </span>
        </a>

        {/* Centered navigation links keep the capsule balanced across both
            LTR and RTL while utilities anchor at the end rim. */}
        <nav
          aria-label="Primary"
          className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 md:flex"
        >
          {links.map((link) => {
            const isActive = link.href === active;
            return (
              <a
                key={link.href}
                href={link.href}
                data-active={isActive}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "press rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
                  isActive
                    ? "nav-halo text-brand-strong"
                    : "text-muted-foreground hover:bg-white/[0.08] hover:text-foreground",
                )}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <LangSwitcher />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label={t.nav.menu}
                className="lg press size-9 rounded-full text-muted-foreground hover:text-foreground md:hidden"
              >
                <Menu className="size-4" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="lg fog-in min-w-44 rounded-[18px] p-1.5"
            >
              {links.map((link) => {
                const isActive = link.href === active;
                return (
                  <DropdownMenuItem key={link.href} asChild>
                    <a
                      href={link.href}
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "w-full cursor-pointer rounded-[10px] text-sm font-medium",
                        isActive && "bg-brand-soft text-brand-strong",
                      )}
                    >
                      {link.label}
                    </a>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Sleek 1-line Top Telemetry Strip beneath the floating header capsule */}
      {activeStation ? (
        <div className="pointer-events-auto mx-auto mt-2 max-w-2xl sm:max-w-3xl">
          <div className="lg flex h-8 items-center justify-between gap-2 rounded-full ps-3 pe-1.5 text-[11px] sm:gap-3 sm:ps-3.5 sm:pe-2">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span
                aria-hidden
                className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.85)]"
              />
              <span
                dir="ltr"
                className="tnum shrink-0 whitespace-nowrap font-mono font-semibold text-foreground"
              >
                {formatDepth(activeStation.depth)} m
              </span>
              <span aria-hidden className="shrink-0 text-white/25">
                ·
              </span>
              <span
                dir="ltr"
                className="tnum shrink-0 whitespace-nowrap font-mono font-medium text-amber-300/90"
              >
                {activeStation.pressure}
              </span>
              <span
                aria-hidden
                className="hidden shrink-0 text-white/20 min-[360px]:inline"
              >
                |
              </span>
              <span className="hidden truncate font-medium text-amber-300/90 min-[360px]:inline">
                {activeStation.petrolTitle}
              </span>
              <span
                aria-hidden
                className="hidden shrink-0 text-white/20 sm:inline"
              >
                /
              </span>
              <span className="hidden truncate font-medium text-cyan-300/90 sm:inline">
                {activeStation.softwareTitle}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div
                role="navigation"
                aria-label={t.depthRuler.jumpLabel}
                className="flex shrink-0 items-center gap-0.5 sm:gap-1"
              >
                {stations.map((station) => {
                  const isCurrent = station.id === activeStation.id;
                  const depthLabel = `${formatDepth(station.depth)} m`;
                  return (
                    <button
                      key={station.id}
                      type="button"
                      onClick={() => jumpToStation(station.sectionId, station.id)}
                      aria-label={`${t.depthRuler.jumpLabel}: ${depthLabel} — ${station.petrolTitle}`}
                      aria-current={isCurrent ? "true" : undefined}
                      title={`${depthLabel} · ${station.petrolTitle}`}
                      className="press flex h-6 items-center justify-center rounded-full px-1 focus-visible:outline-none"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "block rounded-full transition-all duration-200",
                          isCurrent
                            ? "h-1.5 w-4 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.75)]"
                            : "size-1.5 bg-white/30 hover:bg-emerald-400/85",
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              {wellMode === "backdrop" ? (
                <>
                  <span aria-hidden className="hidden h-3.5 w-px bg-white/15 xl:block" />
                  <button
                    type="button"
                    onClick={() => setWellMode("side")}
                    aria-label={t.wellMode.switchTitle}
                    title={t.wellMode.switchTitle}
                    className="press hidden h-6 shrink-0 items-center gap-1 rounded-full bg-amber-500/12 px-2 text-[10.5px] font-semibold text-amber-300/95 transition-colors hover:bg-amber-500/20 hover:text-amber-200 xl:flex"
                  >
                    <PanelLeft
                      className="size-3 shrink-0 rtl:scale-x-[-1]"
                      aria-hidden
                    />
                    <span className="whitespace-nowrap">{t.wellMode.side}</span>
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
