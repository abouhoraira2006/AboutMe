"use client";

import { ArrowUpRight, CodeXml, Globe } from "lucide-react";
import fastyIcon from "@/assets/fasty-icon.png";
import { BlurText } from "@/components/ui/blur-text";
import { tiltGlass, untiltGlass } from "./glass";
import { useLocale } from "./providers";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

/* Letter tiles stand in for app icons: alternating app-dev emerald/cyan,
   petroleum amber gold, and obsidian slate. */
const PROJECT_TILES = ["tile-dev", "tile-petrol", "tile-slate", "tile-dev", "tile-petrol"];

function splitTags(tags: string): string[] {
  return tags
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
}

export function Projects() {
  const { t, wellMode } = useLocale();
  const isBackdrop = wellMode === "backdrop";

  /* The featured app leads; everything else stays in the list. */
  const featured = t.projects.items.find((project) => project.store === "play");
  const rest = t.projects.items.filter((project) => project !== featured);

  return (
    <section id="projects" aria-labelledby="projects-title">
      <div className={isBackdrop ? "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24" : "mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"}>
        <SectionHeading
          headingId="projects-title"
          kicker={t.projects.kicker}
          title={t.projects.title}
          sub={t.projects.sub}
          index={2}
        />

        <div
          className={
            isBackdrop
              ? "grid items-start gap-6 lg:grid-cols-[1fr_180px_1fr] lg:gap-4 xl:grid-cols-[1fr_210px_1fr]"
              : ""
          }
        >
        {featured ? (
          <Reveal className={isBackdrop ? "mb-0" : "mb-5"}>
            <a
              href={featured.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseMove={tiltGlass}
              onMouseLeave={untiltGlass}
              className="lg tilt press lift group relative block overflow-hidden rounded-[28px] border border-amber-500/20 p-6 transition-colors duration-300 hover:border-amber-400/45 sm:rounded-[32px] sm:p-8"
            >
              {/* Warm amber-gold ambient corner wash for the flagship Play release */}
              <span
                aria-hidden
                className="pointer-events-none absolute -end-16 -top-20 size-64 rounded-full bg-amber-500/15 blur-3xl"
              />
              <div className="relative flex items-start justify-between gap-6">
                <img
                  src={fastyIcon.src}
                  alt=""
                  className="hidden size-20 shrink-0 rounded-[22px] object-cover shadow-[0_18px_36px_-16px_rgb(0_0_0/0.6)] ring-1 ring-white/15 transition-transform duration-300 ease-out group-hover:scale-[1.04] sm:block"
                />

                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-gold-soft px-3 py-1 text-[11px] font-semibold text-gold">
                    <Globe className="size-3" aria-hidden />
                    {t.projects.storePlay}
                  </span>
                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                    <BlurText text={featured.name} delay={80} offset={140} />
                  </h3>
                  <p className="mt-2.5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    <BlurText text={featured.desc} delay={20} offset={240} />
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {splitTags(featured.tags).map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 font-mono text-xs text-muted-foreground"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                <span
                  aria-hidden
                  className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-muted-foreground transition-all duration-300 group-hover:border-amber-400/50 group-hover:bg-amber-500 group-hover:text-slate-950 group-hover:shadow-[0_10px_24px_-8px_rgba(245,158,11,0.55)] sm:size-12 rtl:group-hover:-translate-x-1"
                >
                  <ArrowUpRight className="size-5 rtl:-scale-x-100" />
                </span>
              </div>
            </a>
          </Reveal>
        ) : null}

        {isBackdrop ? (
          <div aria-hidden="true" className="hidden lg:block" />
        ) : null}

        <Reveal>
          <ul className="lg rounded-[28px] border border-white/10 p-2 sm:p-3">
            {rest.map((project, index) => (
              <li
                key={project.name}
                className="border-b border-white/[0.06] last:border-b-0"
              >
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseMove={tiltGlass}
                  onMouseLeave={untiltGlass}
                  className="row-spot tilt press group flex items-center gap-4 rounded-[20px] border border-transparent px-4 py-5 transition-all duration-200 hover:border-emerald-500/25 hover:bg-brand-soft/35 sm:gap-6 sm:px-5"
                >
                  <span
                    aria-hidden
                    className={`tile lg ${PROJECT_TILES[index % PROJECT_TILES.length]} hidden size-12 shrink-0 items-center justify-center rounded-[14px] font-display text-xl font-bold sm:flex`}
                  >
                    {project.name.charAt(0)}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                        {project.name}
                      </span>
                      {project.store === "play" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-gold-soft px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                          <Globe className="size-3" aria-hidden />
                          {t.projects.storePlay}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand">
                          <CodeXml className="size-3" aria-hidden />
                          {t.projects.storeCode}
                        </span>
                      )}
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                      {project.desc}
                    </span>
                    <span className="mt-2.5 flex flex-wrap gap-1.5">
                      {splitTags(project.tags).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>

                  <span
                    aria-hidden
                    className="flex size-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-muted-foreground transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-brand/50 group-hover:bg-brand group-hover:text-slate-950 group-hover:shadow-[0_10px_24px_-8px_var(--glow-brand)] rtl:group-hover:-translate-x-0.5"
                  >
                    <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
        </div>
      </div>
    </section>
  );
}
