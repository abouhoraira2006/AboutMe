"use client";

import { useEffect, useRef } from "react";
import { useLocale } from "@/components/site/providers";

type WellboreLabels = {
  surface: string;
  xmasTree: string;
  casing: string;
  tubing: string;
  scssv: string;
  packer: string;
  liner: string;
  perforated: string;
  reservoir: string;
  strataUpper: string;
  strataMid: string;
  strataPay: string;
};

const FALLBACK_WELLBORE: Record<"en" | "ar", WellboreLabels> = {
  en: {
    surface: "Surface Datum",
    xmasTree: "X-mas Tree",
    casing: "Surface & Int. Casing",
    tubing: "Production Tubing",
    scssv: "SCSSV",
    packer: "Production Packer",
    liner: "Production Liner",
    perforated: "Perforated Interval",
    reservoir: "Reservoir Pay Zone",
    strataUpper: "Upper Sandstone",
    strataMid: "Shale / Limestone",
    strataPay: "Hydrocarbon Pay Sand",
  },
  ar: {
    surface: "مستوى السطح",
    xmasTree: "شجرة الميلاد (X-mas Tree)",
    casing: "أنبوب التغليف Casing",
    tubing: "أنبوب الإنتاج Tubing",
    scssv: "صمام الأمان SCSSV",
    packer: "الباكر Packer",
    liner: "البطانة Liner",
    perforated: "المنطقة المثقبة Perforated",
    reservoir: "المكمن Reservoir",
    strataUpper: "حجر رملي علوي",
    strataMid: "طفل صفحي / حجر جيري",
    strataPay: "طبقة المكمن الحاملة للهيدروكربون",
  },
};

const PERFORATION_ROWS = [0, 1, 2, 3, 4, 5, 6];

/**
 * Full-height synchronized Petroleum Production Wellbore & Geological Strata
 * architectural backdrop (`z-0` inside `.site-shell`).
 *
 * Maps 1:1 from Surface (`X-mas Tree` & `Surface Casing` at 0%) down through
 * `Intermediate Casing`, `Production Tubing`, `SCSSV`, `Production Packer`,
 * `Production Liner`, and `Perforated Interval` into the glowing `Reservoir`
 * behind Contact & Footer (`85–100%`). Scroll depth is synced via passive rAF
 * writing `--well-p` (`0..1`) and `data-zone` directly on the container node,
 * avoiding React re-renders per frame.
 */
export function WellboreBackdrop() {
  const { locale, t } = useLocale();
  const rootRef = useRef<HTMLDivElement>(null);

  const labels: WellboreLabels =
    (t as { wellbore?: WellboreLabels }).wellbore ?? FALLBACK_WELLBORE[locale];

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const root = rootRef.current;
      if (!root) return;

      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const p =
        maxScroll > 0
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;

      root.style.setProperty("--well-p", p.toFixed(4));
      const nextZone = p < 0.35 ? "upper" : p < 0.72 ? "mid" : "pay";
      if (root.dataset.zone !== nextZone) {
        root.dataset.zone = nextZone;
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
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-zone="upper"
      className="group/well pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{ "--well-p": "0" } as React.CSSProperties}
    >
      {/* Shared geological lithology patterns (tiled in userSpaceOnUse so
          patterns stay crisp regardless of document height). */}
      <svg className="absolute size-0" focusable="false">
        <defs>
          {/* Upper zone (0–35%): Sandstone dot-matrix */}
          <pattern
            id="wellbore-sandstone"
            width="24"
            height="20"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-4)"
          >
            <circle cx="5" cy="5" r="1.15" fill="#22d3ee" />
            <circle cx="16" cy="9" r="0.9" fill="#f59e0b" />
            <circle cx="10" cy="16" r="1.05" fill="#22d3ee" />
            <circle cx="21" cy="17" r="0.75" fill="#94a3b8" />
          </pattern>

          {/* Mid-upper zone (35–54%): Shale horizontal dashes */}
          <pattern
            id="wellbore-shale"
            width="30"
            height="16"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(2.5)"
          >
            <rect x="2" y="4" width="11" height="1.2" rx="0.6" fill="#22d3ee" />
            <rect x="17" y="11" width="9" height="1.2" rx="0.6" fill="#10b981" />
          </pattern>

          {/* Mid-lower zone (54–72%): Limestone lattice */}
          <pattern
            id="wellbore-limestone"
            width="36"
            height="22"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-2)"
          >
            <path
              d="M0 0.75 H36 M0 11.75 H36 M9 0.75 V11.75 M27 11.75 V22"
              stroke="#94a3b8"
              strokeWidth="1"
              fill="none"
            />
          </pattern>

          {/* Bottom pay zone (72–100%): Porous hydrocarbon reservoir sand */}
          <pattern
            id="wellbore-pay"
            width="22"
            height="22"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="6" r="1.3" fill="#f59e0b" />
            <circle cx="14" cy="4" r="0.95" fill="#fbbf24" />
            <circle cx="9" cy="15" r="1.2" fill="#d97706" />
            <circle cx="18" cy="17" r="1.0" fill="#f59e0b" />
          </pattern>
        </defs>
      </svg>

      {/* ================================================================
          1. GEOLOGICAL ROCK STRATA BANDS (0–35%, 35–72%, 72–100%)
         ================================================================ */}

      {/* Upper Formation (0–35%): Sandstone */}
      <div
        className="
          absolute inset-x-0 top-0 h-[35%] opacity-[0.05]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=upper]/well:opacity-[0.075]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-sandstone)" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent" />
      </div>

      {/* Mid Formation (35–72%): Shale transitioning into Limestone */}
      <div
        className="
          absolute inset-x-0 top-[35%] h-[37%] opacity-[0.045]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=mid]/well:opacity-[0.07]
        "
      >
        <svg className="h-[52%] w-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-shale)" />
        </svg>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
        <svg className="h-[48%] w-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-limestone)" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
      </div>

      {/* Bottom Pay Zone (72–100%): Porous Sandstone + Glowing Reservoir */}
      <div
        className="
          absolute inset-x-0 top-[72%] h-[28%] opacity-[0.055]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=pay]/well:opacity-[0.08]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-pay)" />
        </svg>
      </div>

      {/* Reservoir Hydrocarbon Glow & Depth Contours (85–100%) */}
      <div
        className="
          absolute inset-x-0 bottom-0 h-[22%] opacity-80
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=pay]/well:opacity-100
        "
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 78% 85% at 50% 88%, rgba(245, 158, 11, 0.14), rgba(217, 119, 6, 0.05) 46%, transparent 76%)",
          }}
        />
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-full w-full opacity-[0.16]"
        >
          <path
            d="M-60 210 Q 360 115 720 140 T 1500 205"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1"
            strokeDasharray="6 6"
          />
          <path
            d="M-60 250 Q 380 155 720 175 T 1500 245"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1"
          />
          <path
            d="M-60 292 Q 400 198 720 216 T 1500 288"
            fill="none"
            stroke="#d97706"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        </svg>
      </div>

      {/* ================================================================
          2. CENTERED WELLBORE SCHEMATIC COLUMN (0% -> 100%)
         ================================================================ */}
      <div className="absolute inset-y-0 left-1/2 w-[260px] -translate-x-1/2 sm:w-[340px]">
        {/* Surface Datum Line (top ~2.4%) */}
        <div className="absolute inset-x-0 top-[2.4%] h-px bg-gradient-to-r from-transparent via-cyan-400/20 to-transparent" />

        {/* 0–10%: Surface X-mas Tree Silhouette */}
        <svg
          viewBox="0 0 180 110"
          preserveAspectRatio="xMidYMid meet"
          className="absolute left-1/2 top-[0.9%] w-[132px] -translate-x-1/2 sm:w-[152px]"
        >
          {/* Top crown / cap */}
          <line x1="90" y1="6" x2="90" y2="20" stroke="rgba(245,158,11,0.28)" strokeWidth="2" />
          <circle cx="90" cy="6" r="2.5" fill="rgba(245,158,11,0.34)" />
          {/* Swab valve */}
          <rect x="82" y="20" width="16" height="10" rx="2" fill="none" stroke="rgba(34,211,238,0.26)" strokeWidth="1.4" />
          {/* Wing arms + Chokes */}
          <line x1="36" y1="38" x2="144" y2="38" stroke="rgba(245,158,11,0.24)" strokeWidth="1.8" />
          <circle cx="56" cy="38" r="5" fill="rgba(7,9,13,0.8)" stroke="rgba(245,158,11,0.32)" strokeWidth="1.4" />
          <circle cx="124" cy="38" r="5" fill="rgba(7,9,13,0.8)" stroke="rgba(245,158,11,0.32)" strokeWidth="1.4" />
          <path d="M36 33 L26 38 L36 43 Z" fill="none" stroke="rgba(34,211,238,0.24)" strokeWidth="1.2" />
          <path d="M144 33 L154 38 L144 43 Z" fill="none" stroke="rgba(34,211,238,0.24)" strokeWidth="1.2" />
          {/* Master valve */}
          <rect x="80" y="33" width="20" height="12" rx="2" fill="rgba(7,9,13,0.85)" stroke="rgba(245,158,11,0.3)" strokeWidth="1.4" />
          <rect x="81" y="52" width="18" height="11" rx="2" fill="rgba(7,9,13,0.85)" stroke="rgba(34,211,238,0.28)" strokeWidth="1.4" />
          <line x1="90" y1="45" x2="90" y2="52" stroke="rgba(245,158,11,0.25)" strokeWidth="2" />
          {/* Tubing head & Casing head flanges */}
          <rect x="66" y="68" width="48" height="7" rx="1.5" fill="none" stroke="rgba(34,211,238,0.24)" strokeWidth="1.3" />
          <rect x="54" y="81" width="72" height="8" rx="1.5" fill="none" stroke="rgba(34,211,238,0.2)" strokeWidth="1.3" />
          <line x1="90" y1="63" x2="90" y2="108" stroke="rgba(245,158,11,0.2)" strokeWidth="1.5" />
        </svg>

        {/* 2.5–11%: Surface Casing Walls + Casing Shoe */}
        <div className="absolute left-1/2 top-[2.6%] h-[8.4%] w-[124px] -translate-x-1/2 border-x border-cyan-400/15 sm:w-[144px]">
          <div className="absolute -bottom-1 -start-1.5 size-2.5 border-b border-s border-cyan-400/25" />
          <div className="absolute -bottom-1 -end-1.5 size-2.5 border-b border-e border-cyan-400/25" />
        </div>

        {/* 4–70%: Intermediate / Production Casing Walls + Cement Annulus */}
        <div className="absolute left-1/2 top-[4%] h-[66%] w-[84px] -translate-x-1/2 border-x border-cyan-400/15 bg-gradient-to-b from-cyan-400/[0.015] via-transparent to-amber-400/[0.02] sm:w-[96px]">
          {/* Casing shoe flares at 70% */}
          <div className="absolute -bottom-1 -start-1.5 size-2.5 border-b border-s border-cyan-400/30" />
          <div className="absolute -bottom-1 -end-1.5 size-2.5 border-b border-e border-cyan-400/30" />
        </div>

        {/* 4–82%: Production Tubing Parallel String */}
        <div className="absolute left-1/2 top-[4%] h-[78%] w-[26px] -translate-x-1/2 border-x border-amber-400/20 bg-[#07090d]/45 sm:w-[30px]">
          {/* Scroll-synced glowing fluid column inside Tubing */}
          <div
            className="absolute inset-x-[4px] top-0 origin-top rounded-full"
            style={{
              height: "calc(var(--well-p, 0) * 100%)",
              background:
                "linear-gradient(to bottom, rgba(34, 211, 238, 0.18) 0%, rgba(16, 185, 129, 0.28) 48%, rgba(245, 158, 11, 0.42) 100%)",
              boxShadow: "0 0 12px rgba(16, 185, 129, 0.18)",
            }}
          />
          {/* Glowing active meniscus / downhole depth front */}
          <div
            className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/55 shadow-[0_0_12px_rgba(245,158,11,0.55)]"
            style={{ top: "calc(var(--well-p, 0) * 100%)" }}
          />
        </div>

        {/* ~24%: SCSSV (Subsurface Safety Valve) Symbol */}
        <svg
          viewBox="0 0 90 56"
          preserveAspectRatio="xMidYMid meet"
          className="absolute left-1/2 top-[24%] w-[68px] -translate-x-1/2 sm:w-[76px]"
        >
          {/* Control line running down from surface along tubing outside */}
          <line x1="20" y1="0" x2="20" y2="28" stroke="rgba(34,211,238,0.24)" strokeWidth="1" strokeDasharray="3 2" />
          {/* Valve housing */}
          <rect
            x="27"
            y="8"
            width="36"
            height="40"
            rx="4"
            fill="rgba(7,9,13,0.75)"
            stroke="rgba(34,211,238,0.3)"
            strokeWidth="1.3"
          />
          {/* Flapper gate symbol */}
          <line x1="34" y1="20" x2="56" y2="36" stroke="rgba(245,158,11,0.42)" strokeWidth="1.8" />
          <circle cx="34" cy="20" r="2.2" fill="rgba(245,158,11,0.45)" />
        </svg>

        {/* ~37% & ~60%: VLP / Gas Lift Upward Flow Chevrons inside Tubing */}
        <svg
          viewBox="0 0 40 60"
          preserveAspectRatio="xMidYMid meet"
          className="absolute left-1/2 top-[38%] w-[24px] -translate-x-1/2 opacity-40"
        >
          <path d="M13 18 L20 10 L27 18" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <path d="M13 34 L20 26 L27 34" fill="none" stroke="#22d3ee" strokeWidth="1.5" />
          <path d="M13 50 L20 42 L27 50" fill="none" stroke="#10b981" strokeWidth="1.5" />
        </svg>

        {/* ~50%: Production Packer Sealing Annulus between Casing and Tubing */}
        <svg
          viewBox="0 0 140 64"
          preserveAspectRatio="xMidYMid meet"
          className="absolute left-1/2 top-[50%] w-[98px] -translate-x-1/2 sm:w-[112px]"
        >
          {/* Left annulus seal & slip cones */}
          <polygon points="22,12 52,18 52,46 22,52" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.36)" strokeWidth="1.3" />
          <line x1="25" y1="24" x2="49" y2="24" stroke="rgba(34,211,238,0.3)" strokeWidth="1.2" />
          <line x1="25" y1="40" x2="49" y2="40" stroke="rgba(34,211,238,0.3)" strokeWidth="1.2" />
          {/* Right annulus seal & slip cones */}
          <polygon points="118,12 88,18 88,46 118,52" fill="rgba(245,158,11,0.12)" stroke="rgba(245,158,11,0.36)" strokeWidth="1.3" />
          <line x1="91" y1="24" x2="115" y2="24" stroke="rgba(34,211,238,0.3)" strokeWidth="1.2" />
          <line x1="91" y1="40" x2="115" y2="40" stroke="rgba(34,211,238,0.3)" strokeWidth="1.2" />
          {/* Packer mandrel collar */}
          <rect x="52" y="15" width="36" height="34" rx="2" fill="none" stroke="rgba(245,158,11,0.35)" strokeWidth="1.3" />
        </svg>

        <svg
          viewBox="0 0 40 60"
          preserveAspectRatio="xMidYMid meet"
          className="absolute left-1/2 top-[60%] w-[24px] -translate-x-1/2 opacity-40"
        >
          <path d="M13 18 L20 10 L27 18" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
          <path d="M13 34 L20 26 L27 34" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <path d="M13 50 L20 42 L27 50" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
        </svg>

        {/* 70–94%: Liner Hanger + Production Liner */}
        <div className="absolute left-1/2 top-[69.8%] h-[24.2%] w-[58px] -translate-x-1/2 border-x border-amber-400/22 bg-gradient-to-b from-amber-500/[0.03] to-amber-500/[0.07] sm:w-[68px]">
          {/* Liner hanger collar at 70% */}
          <div className="absolute -top-1 -inset-x-3 h-2.5 rounded-sm border border-amber-400/30 bg-amber-500/10" />
          {/* Bottomhole liner shoe / float collar */}
          <div className="absolute inset-x-0 bottom-0 h-1.5 border-t border-amber-400/35 bg-amber-500/15" />
        </div>

        {/* 76–91%: Radial Perforated Interval Channels piercing into Formation */}
        <div className="absolute left-1/2 top-[76%] flex h-[15%] w-[210px] -translate-x-1/2 flex-col justify-between sm:w-[260px]">
          {PERFORATION_ROWS.map((row) => (
            <svg
              key={row}
              viewBox="0 0 260 16"
              preserveAspectRatio="xMidYMid meet"
              className="h-3.5 w-full"
            >
              {/* Left perforation tunnel */}
              <polygon
                points="94,6 18,8 94,10"
                fill="rgba(245, 158, 11, 0.18)"
                stroke="rgba(245, 158, 11, 0.34)"
                strokeWidth="0.9"
              />
              {/* Right perforation tunnel */}
              <polygon
                points="166,6 242,8 166,10"
                fill="rgba(245, 158, 11, 0.18)"
                stroke="rgba(245, 158, 11, 0.34)"
                strokeWidth="0.9"
              />
            </svg>
          ))}
        </div>
      </div>

      {/* ================================================================
          3. TECHNICAL EDGE LABELS (lg+ screens, logical end edge so it
             never collides with DepthRuler on start-6)
         ================================================================ */}
      <div className="hidden lg:block">
        <SchematicLabel top="1.4%" tone="cyan" text={labels.surface} />
        <SchematicLabel top="4.4%" tone="amber" text={labels.xmasTree} />
        <SchematicLabel top="8.8%" tone="cyan" text={labels.casing} />
        <SchematicLabel top="18%" tone="cyan" text={labels.strataUpper} />
        <SchematicLabel top="22.5%" tone="amber" text={labels.tubing} />
        <SchematicLabel top="27%" tone="cyan" text={labels.scssv} />
        <SchematicLabel top="42%" tone="cyan" text={labels.strataMid} />
        <SchematicLabel top="51%" tone="amber" text={labels.packer} />
        <SchematicLabel top="71%" tone="cyan" text={labels.liner} />
        <SchematicLabel top="77%" tone="amber" text={labels.strataPay} />
        <SchematicLabel top="83%" tone="amber" text={labels.perforated} />
        <SchematicLabel top="93.5%" tone="amber" text={labels.reservoir} strong />
      </div>
    </div>
  );
}

function SchematicLabel({
  top,
  tone,
  text,
  strong = false,
}: {
  top: string;
  tone: "amber" | "cyan";
  text: string;
  strong?: boolean;
}) {
  const textClass =
    tone === "amber"
      ? strong
        ? "text-amber-400/35"
        : "text-amber-400/25"
      : "text-cyan-400/25";
  const tickClass = tone === "amber" ? "bg-amber-400/25" : "bg-cyan-400/25";

  return (
    <div
      style={{ top }}
      className={`absolute end-4 xl:end-8 flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest ${textClass}`}
    >
      <span className="max-w-[180px] truncate text-end">{text}</span>
      <span className={`h-px w-4 shrink-0 ${tickClass}`} />
    </div>
  );
}
