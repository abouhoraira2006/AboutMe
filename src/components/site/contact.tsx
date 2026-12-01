"use client";

import { useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { BlurText } from "@/components/ui/blur-text";
import { magnetPull, magnetRelease, tiltGlass, untiltGlass } from "./glass";
import {
  FacebookIcon,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
} from "./icons";
import { useLocale } from "./providers";
import { Reveal } from "./reveal";
import { SectionHeading } from "./section-heading";

/**
 * Maps the explicit channel icon key to its mark. Both GitHub accounts are
 * listed (the primary account first). Exported so the hero can render the
 * same marks on its social row.
 */
export function ChannelIcon({ icon, className }: { icon: string; className?: string }) {
  switch (icon) {
    case "github":
      return <GithubIcon className={className} aria-hidden />;
    case "linkedin":
      return <LinkedinIcon className={className} aria-hidden />;
    case "email":
      return <Mail className={className} aria-hidden />;
    case "instagram":
      return <InstagramIcon className={className} aria-hidden />;
    case "facebook":
      return <FacebookIcon className={className} aria-hidden />;
    default:
      return <Mail className={className} aria-hidden />;
  }
}

/* Each social channel wears its TRUE brand color: GitHub near-black,
   LinkedIn blue, Email amber-gold, the Instagram gradient, Facebook blue. */
const CHANNEL_TILES: Record<string, string> = {
  github: "tile-github",
  linkedin: "tile-linkedin",
  email: "tile-email",
  instagram: "tile-instagram",
  facebook: "tile-facebook",
};

/** Resolves a channel icon key to its brand tile class. Exported so the
 *  hero's compact social row wears the same correct brand colors. */
export function channelTile(icon: string): string {
  return CHANNEL_TILES[icon] ?? "tile-slate";
}

export function Contact() {
  const { t, wellMode, locale } = useLocale();
  const isBackdrop = wellMode === "backdrop";
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = (e: React.MouseEvent, email: string) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard?.writeText(email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    }).catch(() => {});
  };

  return (
    <section id="contact" aria-labelledby="contact-title">
      <div className={isBackdrop ? "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24" : "mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"}>
        <SectionHeading
          headingId="contact-title"
          kicker={t.contact.kicker}
          title={t.contact.title}
          index={4}
        />

        <div className={isBackdrop ? "grid items-start gap-8 lg:grid-cols-[1fr_180px_1fr] lg:gap-4 xl:grid-cols-[1fr_210px_1fr]" : ""}>
        <Reveal>
          <div
            onMouseMove={tiltGlass}
            onMouseLeave={untiltGlass}
            className="lg tilt press relative overflow-hidden rounded-[28px] border border-white/10 p-6 text-center transition-colors duration-300 hover:border-amber-500/30 sm:p-10"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-1/4 -top-24 h-44 rounded-full bg-amber-500/10 blur-3xl"
            />
            <div className="relative mx-auto max-w-xl">
              <h3 className="text-balance font-display text-3xl font-bold tracking-tight sm:text-4xl">
                <BlurText text={t.contact.heading} delay={60} />
              </h3>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
                <BlurText text={t.contact.text} delay={24} offset={180} />
              </p>
              <div className="mt-8">
                <a
                  href="https://www.linkedin.com/in/hammi-abou-houraira/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseMove={(e) => magnetPull(e, 8)}
                  onMouseLeave={magnetRelease}
                  className="btn-glossy press inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold"
                >
                  <LinkedinIcon className="size-4" aria-hidden />
                  <span>{t.contact.cta}</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>

        {isBackdrop ? (
          <div aria-hidden="true" className="hidden lg:block" />
        ) : null}

        <Reveal delay={120}>
          <p className={isBackdrop ? "mb-5 flex items-center justify-center gap-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted-foreground lg:justify-start" : "mb-5 mt-14 flex items-center justify-center gap-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-muted-foreground"}>
            <span aria-hidden className="channels-tick" />
            {t.contact.channelsTitle}
            <span aria-hidden className="channels-tick channels-tick-end" />
          </p>
          <ul className={isBackdrop ? "grid gap-3.5 sm:grid-cols-2" : "grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3"}>
            {t.contact.channels.map((channel, index) => {
              const isEmail = channel.icon === "email";
              const isExternal = !channel.href.startsWith("mailto:");
              return (
                <li
                  key={`${channel.href}-${index}`}
                  onMouseMove={tiltGlass}
                  onMouseLeave={untiltGlass}
                  className="lg tilt press lift group flex items-center rounded-[20px] border border-white/10 transition-colors duration-300 hover:border-brand/35"
                >
                  <a
                    href={channel.href}
                    target={isExternal ? "_blank" : undefined}
                    rel={isExternal ? "noopener noreferrer" : undefined}
                    className="flex min-w-0 flex-1 items-center gap-3.5 px-4 py-3.5 sm:px-5 sm:py-4"
                  >
                    <span
                      aria-hidden
                      className={`tile lg ${channelTile(channel.icon)} flex size-10 shrink-0 items-center justify-center rounded-[12px] transition-transform duration-300 group-hover:scale-105`}
                    >
                      <ChannelIcon icon={channel.icon} className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">
                        {channel.name}
                        {isExternal ? <span className="sr-only"> (opens in a new tab)</span> : null}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[12.5px] text-muted-foreground">
                        {channel.handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground/60 transition-all duration-300 group-hover:text-brand rtl:-scale-x-100"
                    />
                  </a>
                  {isEmail ? (
                    <button
                      type="button"
                      onClick={(e) => handleCopyEmail(e, channel.handle)}
                      aria-label={locale === "ar" ? "نسخ البريد الإلكتروني" : "Copy email address"}
                      title={locale === "ar" ? "نسخ البريد" : "Copy email"}
                      className="press me-3 flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors hover:border-amber-500/40 hover:text-amber-300 sm:me-4"
                    >
                      {copiedEmail ? (
                        <Check className="size-3.5 text-emerald-400" aria-hidden />
                      ) : (
                        <Copy className="size-3.5" aria-hidden />
                      )}
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Reveal>
        </div>
      </div>
    </section>
  );
}
