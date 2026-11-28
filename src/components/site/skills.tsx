"use client";

import { useSyncExternalStore } from "react";
import { CodeXml, Server, Smartphone, Wrench } from "lucide-react";
import {
  Marquee,
  MarqueeContent,
  MarqueeItem,
} from "@/components/ui/marquee";
import { tiltGlass, untiltGlass } from "./glass";
import { useLocale } from "./providers";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      /* Safari 13 / iOS 13 predate MediaQueryList.addEventListener;
         without the fallback the subscribe call throws during commit
         and takes the whole page down on those browsers. */
      if (typeof mq.addEventListener === "function") {
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
      }
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/* Harmonized obsidian-petrol-dev tile accents for each skill category. */
const GROUP_TILES = [
  { Icon: Smartphone, tile: "tile-dev" },
  { Icon: Server, tile: "tile-petrol" },
  { Icon: Wrench, tile: "tile-slate" },
  { Icon: CodeXml, tile: "tile-dev" },
];

/**
 * Full-bleed tech ticker on a frosted glass shelf (see .skills-rail in
 * globals.css). Runs left-to-right (dir="ltr") because react-fast-marquee
 * positions clones with LTR math. Pauses on hover and stops under reduced
 * motion.
 */
function SkillsMarquee({ items }: { items: string[] }) {
  const reduced = usePrefersReducedMotion();

  return (
    <div aria-hidden="true" dir="ltr" className="skills-rail lg">
      <Marquee className="marquee-mask">
        <MarqueeContent speed={38} play={!reduced}>
          {items.map((item, index) => (
            <MarqueeItem
              key={`${item}-${index}`}
              className="flex items-center"
            >
              <span
                className="skills-chip inline-flex items-center whitespace-nowrap"
                style={{ "--chip-i": index % 12 } as React.CSSProperties}
              >
                {item}
              </span>
              <span
                aria-hidden
                className={`mx-5 size-1.5 shrink-0 rounded-full ${
                  index % 2 === 0 ? "bg-amber-400/80" : "bg-brand/80"
                }`}
              />
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  );
}

export function Skills() {
  const { t } = useLocale();
  const items = Array.from(new Set(t.skills.groups.flatMap((group) => group.items)));

  return (
    <section id="skills" aria-labelledby="skills-title">
      <div className="mx-auto max-w-5xl px-5 pt-16 sm:px-8 sm:pt-24">
        <SectionHeading
          headingId="skills-title"
          kicker={t.skills.kicker}
          title={t.skills.title}
          sub={t.skills.sub}
          index={3}
        />
      </div>

      <Reveal className="reveal-shelf">
        <SkillsMarquee items={items} />
      </Reveal>

      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:pb-24 sm:pt-16">
        <Reveal>
          <ul className="grid gap-4 md:grid-cols-2">
            {t.skills.groups.map((group, index) => {
              const { Icon, tile } = GROUP_TILES[index % GROUP_TILES.length];
              return (
                <li
                  key={group.title}
                  onMouseMove={tiltGlass}
                  onMouseLeave={untiltGlass}
                  className="lg tilt press group rounded-[24px] border border-white/10 p-5 transition-colors duration-300 hover:border-emerald-500/30 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-4">
                    <h3 className="flex items-center gap-3 text-[15px] font-semibold">
                      <span
                        aria-hidden
                        className={`tile lg ${tile} flex size-9 shrink-0 items-center justify-center rounded-[11px] transition-transform duration-300 group-hover:scale-105`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span>{group.title}</span>
                    </h3>
                    <span
                      aria-hidden="true"
                      className="tnum rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                    >
                      {String(group.items.length).padStart(2, "0")}
                    </span>
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="cursor-default rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-1.5 text-sm font-medium text-secondary-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand-soft hover:text-brand"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
