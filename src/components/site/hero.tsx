"use client";

import { ArrowDown, BadgeCheck, Server, Smartphone, SquareTerminal } from "lucide-react";
import { BlurText } from "@/components/ui/blur-text";
import { ChannelIcon, channelTile } from "./contact";
import { magnetPull, magnetRelease, tiltGlass, untiltGlass } from "./glass";
import { useLocale } from "./providers";
import { TerminalCard } from "./terminal-card";

/* Key stat icon tiles aligned with the obsidian-petrol-dev palette:
   dev (emerald/cyan), petrol (amber gold), and slate (Linux/Unix). */
const META_TILES = [
  { Icon: Smartphone, tile: "tile-dev" },
  { Icon: Server, tile: "tile-petrol" },
  { Icon: SquareTerminal, tile: "tile-slate" },
];

const WAVE = {
  badge: { "--enter-d": "50ms", "--enter-y": "4px" },
  name: { "--enter-d": "110ms", "--enter-y": "16px" },
  ctas: { "--enter-d": "340ms", "--enter-y": "8px" },
  socials: { "--enter-d": "400ms", "--enter-y": "6px" },
  stats: { "--enter-d": "460ms", "--enter-y": "12px" },
  terminal: { "--enter-d": "220ms", "--enter-y": "14px" },
} as const;

export function Hero() {
  const { t, wellMode } = useLocale();
  const linkedInChannel = t.contact.channels.find((channel) => channel.icon === "linkedin");
  const isBackdrop = wellMode === "backdrop";

  return (
    <section
      id="top"
      aria-label="Introduction"
      className="relative pb-12 pt-6 sm:pb-24 sm:pt-18 lg:pt-22"
    >
      <div aria-hidden className="hero-glow" />
      <div className={isBackdrop ? "relative mx-auto max-w-7xl px-4 sm:px-8" : "relative mx-auto max-w-6xl px-4 sm:px-8"}>
        <div
          className={
            isBackdrop
              ? "grid items-center gap-8 lg:grid-cols-[1.12fr_180px_1fr] lg:gap-4 lg:pt-24 xl:grid-cols-[1.15fr_210px_1fr] xl:pt-28"
              : "grid items-center gap-8 lg:grid-cols-[1.15fr_0.95fr] lg:gap-12"
          }
        >
          {/* Left / start column: editorial identity, CTAs, socials, and stats */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-start">
            <p
              className="entrance lg inline-flex max-w-full items-center gap-2 rounded-full px-3.5 py-1.5 sm:px-4"
              style={WAVE.badge as React.CSSProperties}
            >
              <BadgeCheck className="size-3.5 shrink-0 text-brand" aria-hidden />
              <span className="text-[12px] font-medium text-muted-foreground sm:text-[13px]">
                {t.hero.badge}
              </span>
            </p>

            <h1
              className={
                isBackdrop
                  ? "entrance entrance-fog mt-6 text-balance font-display text-[clamp(2.15rem,4.3vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-0.03em]"
                  : "entrance entrance-fog mt-6 text-balance font-display text-[clamp(2.5rem,7.2vw,4.35rem)] font-extrabold leading-[1.04] tracking-[-0.035em]"
              }
              style={WAVE.name as React.CSSProperties}
            >
              <span className="relative inline-block">
                <span aria-hidden className="hero-halo">
                  {t.name}
                </span>
                <span className="name-aurora">{t.name}</span>
              </span>
            </h1>

            <p className="text-shimmer mt-5 text-lg font-medium sm:text-xl">
              <BlurText text={t.hero.role} delay={50} offset={180} />
            </p>

            <p className="ink-drift mt-3.5 max-w-xl text-base leading-relaxed sm:text-lg">
              <BlurText text={t.hero.intro} delay={30} offset={260} />
            </p>

            <div
              className="entrance mt-7 flex flex-wrap items-center justify-center gap-2.5 sm:mt-8 sm:gap-3 lg:justify-start"
              style={WAVE.ctas as React.CSSProperties}
            >
              <a
                href="#projects"
                onMouseMove={(e) => magnetPull(e, 8)}
                onMouseLeave={magnetRelease}
                className="btn-glossy press group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold sm:px-6 sm:py-3 sm:text-[15px]"
              >
                <ArrowDown
                  className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden
                />
                <span>{t.hero.ctaPrimary}</span>
              </a>

              <a
                href="https://github.com/hammi2"
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={(e) => magnetPull(e, 6)}
                onMouseLeave={magnetRelease}
                className="lg press lift inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground sm:px-5 sm:py-3 sm:text-[15px]"
              >
                <ChannelIcon icon="github" className="size-4" />
                <span>{t.hero.ctaSecondary}</span>
              </a>

              <a
                href="https://www.linkedin.com/in/hammi-abou-houraira/"
                target="_blank"
                rel="noopener noreferrer"
                onMouseMove={(e) => magnetPull(e, 6)}
                onMouseLeave={magnetRelease}
                className="lg press lift inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-foreground sm:px-5 sm:py-3 sm:text-[15px]"
              >
                <ChannelIcon icon="linkedin" className="size-4 text-cyan-300" />
                <span>{linkedInChannel?.name ?? "LinkedIn"}</span>
              </a>
            </div>

            {/* Compact social row for remaining channels */}
            <ul
              className="entrance mt-6 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
              style={WAVE.socials as React.CSSProperties}
            >
              {t.contact.channels
                .filter((channel) => channel.icon !== "github" && channel.icon !== "linkedin")
                .map((channel) => {
                  const isExternal = !channel.href.startsWith("mailto:");
                  return (
                    <li key={channel.href}>
                      <a
                        href={channel.href}
                        target={isExternal ? "_blank" : undefined}
                        rel={isExternal ? "noopener noreferrer" : undefined}
                        aria-label={
                          isExternal
                            ? `${channel.name} (${channel.handle}) - opens in a new tab`
                            : `${channel.name} (${channel.handle})`
                        }
                        onMouseMove={(e) => magnetPull(e, 5, " scale(1.07)")}
                        onMouseLeave={magnetRelease}
                        className={`tile lg press ${channelTile(channel.icon)} flex size-10 items-center justify-center rounded-full`}
                      >
                        <ChannelIcon icon={channel.icon} className="size-4" />
                      </a>
                    </li>
                  );
                })}
            </ul>

            <dl
              className="entrance mt-10 grid w-full gap-3 sm:grid-cols-3"
              style={WAVE.stats as React.CSSProperties}
            >
              {t.hero.meta.map((item, index) => {
                const { Icon, tile } = META_TILES[index] ?? META_TILES[0];
                return (
                  <div
                    key={item.k}
                    onMouseMove={tiltGlass}
                    onMouseLeave={untiltGlass}
                    className="lg tilt press lift rounded-[20px] px-4 py-4 text-start"
                  >
                    <dt className="flex items-center gap-2.5 text-[12.5px] font-medium text-muted-foreground">
                      <span
                        aria-hidden
                        className={`tile lg ${tile} flex size-8 shrink-0 items-center justify-center rounded-[10px]`}
                      >
                        <Icon className="size-4" />
                      </span>
                      <span className="truncate">{item.k}</span>
                    </dt>
                    <dd className="tnum mt-2.5 text-[15px] font-semibold leading-snug">
                      {item.v}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>

          {isBackdrop ? (
            <div aria-hidden="true" className="hidden lg:block" />
          ) : null}

          {/* Right / end column: interactive Linux terminal */}
          <div
            className="entrance w-full min-w-0"
            style={WAVE.terminal as React.CSSProperties}
          >
            <TerminalCard />
          </div>
        </div>
      </div>
    </section>
  );
}
