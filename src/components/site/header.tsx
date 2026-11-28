"use client";

import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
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

export function Header() {
  const { t } = useLocale();
  const [active, setActive] = useState("");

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

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4 xl:ps-[296px]">
      {/* Floating obsidian glass capsule: permanent Liquid Glass showcase
          with emerald/cyan & amber-gold engineering accents and active
          scrollspy highlight. */}
      <div
        className="entrance lg lens-full relative mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 rounded-full ps-4 pe-2 sm:max-w-3xl sm:ps-5"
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

        <div className="flex items-center gap-2">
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
    </header>
  );
}
