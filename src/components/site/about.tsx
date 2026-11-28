"use client";

import { GraduationCap, Layers, Sparkles, Star } from "lucide-react";
import { BlurText } from "@/components/ui/blur-text";
import { tiltGlass, untiltGlass } from "./glass";
import { useLocale } from "./providers";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

/* Harmonized obsidian-petrol-dev tile accents: petroleum amber, app-dev
   emerald/cyan, and slate. */
const HIGHLIGHT_TILES = [
  { Icon: GraduationCap, tile: "tile-petrol" },
  { Icon: Layers, tile: "tile-dev" },
  { Icon: Sparkles, tile: "tile-slate" },
];

export function About() {
  const { t, wellMode } = useLocale();
  const isBackdrop = wellMode === "backdrop";

  return (
    <section id="about" aria-labelledby="about-title">
      <div className={isBackdrop ? "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24" : "mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"}>
        <SectionHeading
          headingId="about-title"
          kicker={t.about.kicker}
          title={t.about.title}
          index={1}
        />

        <div
          className={
            isBackdrop
              ? "grid items-start gap-8 lg:grid-cols-[1fr_180px_1fr] lg:gap-4 xl:grid-cols-[1fr_210px_1fr]"
              : "grid items-start gap-8 md:grid-cols-[1.45fr_1fr] md:gap-12"
          }
        >
          <div className="lg rounded-[24px] border border-white/10 p-6 sm:p-8">
            <div className="space-y-5 text-base leading-relaxed text-foreground/95 sm:text-[17px]">
              <p>
                <BlurText text={t.about.p1} delay={26} />
              </p>
              <p className="text-muted-foreground">
                <BlurText text={t.about.p2} delay={26} offset={160} />
              </p>
            </div>
          </div>

          {isBackdrop ? (
            <div aria-hidden="true" className="hidden lg:block" />
          ) : null}

          <Reveal delay={150}>
            <aside
              onMouseMove={tiltGlass}
              onMouseLeave={untiltGlass}
              className="lg tilt press rounded-[24px] border border-white/10 p-5 transition-colors duration-300 hover:border-amber-500/30 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3 border-b border-border/70 pb-4">
                <h3 className="flex items-center gap-2 text-[15px] font-semibold">
                  <Sparkles className="size-4 text-gold" aria-hidden />
                  {t.about.highlightsTitle}
                </h3>
                <span
                  aria-hidden="true"
                  className="tnum rounded-full border border-amber-500/25 bg-gold-soft px-2 py-0.5 font-mono text-[10px] font-medium text-gold"
                >
                  {String(t.about.highlights.length).padStart(2, "0")}
                </span>
              </div>
              <ul className="mt-1">
                {t.about.highlights.map((highlight, index) => {
                  const { Icon, tile } = HIGHLIGHT_TILES[index] ?? {
                    Icon: Star,
                    tile: "tile-slate",
                  };
                  return (
                    <li
                      key={highlight}
                      className="group flex items-start gap-3.5 border-b border-border/50 py-4 last:border-b-0 last:pb-0"
                    >
                      <span
                        aria-hidden
                        className={`tile lg ${tile} mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[11px] transition-transform duration-300 ease-out group-hover:scale-105`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <p className="pt-1 text-sm leading-relaxed text-foreground/90">
                        {highlight}
                      </p>
                    </li>
                  );
                })}
              </ul>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
