"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useLocale } from "@/components/site/providers";
import { WellboreSchematic } from "@/components/log/wellbore-schematic";

type WellMode = "backdrop" | "side" | "hidden";

type WellboreLabels = {
  surface: string;
  xmasTree: string;
  masterValves: string;
  wingChoke: string;
  wellhead: string;
  surfaceCasing: string;
  interCasing: string;
  prodCasing: string;
  tubing: string;
  scssv: string;
  spm: string;
  ssd: string;
  packer: string;
  linerHanger: string;
  liner: string;
  perforated: string;
  reservoir: string;
  strataUpper: string;
  strataMid: string;
  strataPay: string;
};

const FALLBACK_WELLBORE: Record<"en" | "ar", WellboreLabels> = {
  en: {
    surface: "Surface Datum · 0 m",
    xmasTree: "X-mas Tree",
    masterValves: "Master Valves",
    wingChoke: "Wing & Choke",
    wellhead: "Wellhead",
    surfaceCasing: "13-3/8\" Surface Casing",
    interCasing: "9-5/8\" Int. Casing",
    prodCasing: "7\" Casing Shoe",
    tubing: "3-1/2\" Tubing",
    scssv: "SCSSV",
    spm: "SPM",
    ssd: "SSD",
    packer: "Production Packer",
    linerHanger: "Liner Hanger",
    liner: "4-1/2\" Perforated Liner",
    perforated: "Perforated Interval",
    reservoir: "Cambrian Ra Sandstone · 3,400 m · Pr 355 bar",
    strataUpper: "Upper Sandstone",
    strataMid: "Triassic Shale & Limestone",
    strataPay: "Cambrian Ra Pay Sand",
  },
  ar: {
    surface: "مستوى السطح · 0 م",
    xmasTree: "شجرة الميلاد X-mas Tree",
    masterValves: "صمامات الأمان الرئيسية",
    wingChoke: "صمام الجناح والخانق",
    wellhead: "رأس البئر Wellhead",
    surfaceCasing: "تغليف سطحي 13-3/8\"",
    interCasing: "تغليف وسطي 9-5/8\"",
    prodCasing: "حذاء التغليف الإنتاجي 7\"",
    tubing: "أنبوب الإنتاج 3-1/2\"",
    scssv: "صمام الأمان SCSSV",
    spm: "مندل جانبي SPM",
    ssd: "صمام التدوير SSD",
    packer: "الباكر Packer",
    linerHanger: "معلّق البطانة Liner Hanger",
    liner: "بطانة مثقبة 4-1/2\"",
    perforated: "المنطقة المثقبة Perforated",
    reservoir: "مكمن حاسي مسعود الكامبري Ra · 3,400 م · Pr 355 bar",
    strataUpper: "حجر رملي علوي",
    strataMid: "سجيل ثلاثي وحجر جيري",
    strataPay: "رمل الكامبري الحامل للهيدروكربون",
  },
};

/**
 * Full-page Geological Rock Strata & Bottom Hassi Messaoud Reservoir Horizon (`z-0`).
 *
 * Vertical wellbore hardware lives in the dedicated 280px `DepthRuler` corridor on
 * `xl+`, keeping the main content area completely free of center-axis pipes while
 * displaying:
 * - Four distinct geological strata bands (`0..3,400 m`) with Hassi Messaoud
 *   formation horizon lines (`~850 m`, `~1,750 m`, `~2,650 m`, `~3,400 m`)
 * - Bottom horizontal subsurface cross-section behind & below Contact/Footer:
 *   Top seal (`~3,250 m`), `7" Casing Shoe` + `Liner Hanger` + `4-1/2" Perforated
 *   Liner` with radial perforations firing into the glowing Cambrian Ra Sandstone
 *   anticline reservoir (`~3,400 m · Pr 355 bar`).
 */
export function WellboreBackdrop() {
  const localeCtx = useLocale() as ReturnType<typeof useLocale> & {
    wellMode?: WellMode;
  };
  const { locale, t } = localeCtx;
  const wellMode: WellMode = localeCtx.wellMode ?? "backdrop";

  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  const labels: WellboreLabels = {
    ...FALLBACK_WELLBORE[locale],
    ...((t as { wellbore?: Partial<WellboreLabels> }).wellbore ?? {}),
  };
  const stations = t.depthRuler.stations;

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
      const nextZone = p < 0.28 ? "upper" : p < 0.72 ? "mid" : "pay";
      if (root.dataset.zone !== nextZone) {
        root.dataset.zone = nextZone;
      }

      if (stations.length > 0) {
        let nextIndex = 0;
        const nearBottom =
          maxScroll > 0 &&
          window.scrollY + window.innerHeight >= doc.scrollHeight - 24;

        if (nearBottom) {
          nextIndex = stations.length - 1;
        } else {
          const anchorY = window.innerHeight * 0.35;
          for (let i = 0; i < stations.length; i++) {
            const el = document.getElementById(stations[i].sectionId);
            if (!el) continue;
            if (el.getBoundingClientRect().top <= anchorY) {
              nextIndex = i;
            }
          }
        }

        if (nextIndex !== activeIndexRef.current) {
          activeIndexRef.current = nextIndex;
          setActiveIndex(nextIndex);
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
  }, [stations, wellMode]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-zone="upper"
      className="group/well pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
      style={{ "--well-p": "0" } as React.CSSProperties}
    >
      {/* Shared geological lithology patterns (userSpaceOnUse keeps grain crisp
          at any document height). */}
      <svg className="absolute size-0" focusable="false">
        <defs>
          {/* 0–25% (~0–850 m): Upper Sandstone dot-matrix & cross-bedding */}
          <pattern
            id="wellbore-sandstone"
            width="28"
            height="22"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-4)"
          >
            <circle cx="5" cy="5" r="1.25" fill="#22d3ee" />
            <circle cx="17" cy="9" r="0.95" fill="#f59e0b" />
            <circle cx="11" cy="17" r="1.15" fill="#22d3ee" />
            <circle cx="24" cy="18" r="0.85" fill="#94a3b8" />
            <line x1="2" y1="12" x2="10" y2="12" stroke="#22d3ee" strokeWidth="0.6" strokeOpacity="0.45" />
          </pattern>

          {/* 25–52% (~850–1,750 m): Fissile Triassic Shale dashes */}
          <pattern
            id="wellbore-shale"
            width="32"
            height="18"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(2.2)"
          >
            <rect x="2" y="4" width="12" height="1.35" rx="0.65" fill="#22d3ee" />
            <rect x="18" y="11" width="10" height="1.35" rx="0.65" fill="#10b981" />
            <rect x="8" y="15" width="7" height="1" rx="0.5" fill="#94a3b8" />
          </pattern>

          {/* 52–76% (~1,750–2,650 m): Carboniferous Limestone & Dolomite lattice */}
          <pattern
            id="wellbore-limestone"
            width="38"
            height="22"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-1.8)"
          >
            <path
              d="M0 0.75 H38 M0 11.75 H38 M10 0.75 V11.75 M28 11.75 V22"
              stroke="#94a3b8"
              strokeWidth="1.1"
              fill="none"
            />
            <circle cx="19" cy="6" r="0.7" fill="#22d3ee" />
            <circle cx="6" cy="17" r="0.7" fill="#10b981" />
          </pattern>

          {/* 76–100% (~2,650–3,400 m): Porous Cambrian Ra Sandstone */}
          <pattern
            id="wellbore-pay"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="6" r="1.4" fill="#f59e0b" />
            <circle cx="15" cy="4" r="1.05" fill="#fbbf24" />
            <circle cx="10" cy="15" r="1.25" fill="#d97706" />
            <circle cx="19" cy="18" r="1.1" fill="#f59e0b" />
            <circle cx="21" cy="9" r="0.75" fill="#fbbf24" />
          </pattern>

          {/* Cap Rock seal diagonal hatching for the ~3,250 m horizon */}
          <pattern
            id="wellbore-caprock"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(32)"
          >
            <line x1="0" y1="8" x2="16" y2="8" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.35" />
          </pattern>
        </defs>
      </svg>

      {/* ================================================================
          1. GEOLOGICAL ROCK STRATA BANDS (طبقات صخرية — 0 to 3,400 m)
         ================================================================ */}

      {/* Band 1 (0–25%, 0 to ~850 m): Upper Sandstone */}
      <div
        className="
          absolute inset-x-0 top-0 h-[25%] opacity-[0.065]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=upper]/well:opacity-[0.095]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-sandstone)" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-cyan-400/55 to-transparent" />
      </div>

      {/* Band 2 (25–52%, ~850 to ~1,750 m): Triassic Shale */}
      <div
        className="
          absolute inset-x-0 top-[25%] h-[27%] opacity-[0.065]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=mid]/well:opacity-[0.095]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-shale)" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
      </div>

      {/* Band 3 (52–76%, ~1,750 to ~2,650 m): Limestone & Dolomite */}
      <div
        className="
          absolute inset-x-0 top-[52%] h-[24%] opacity-[0.065]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=mid]/well:opacity-[0.095]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-limestone)" />
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
      </div>

      {/* Band 4 (76–100%, ~2,650 to ~3,400 m): Cambrian Ra Pay Sandstone */}
      <div
        className="
          absolute inset-x-0 top-[76%] h-[24%] opacity-[0.07]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=pay]/well:opacity-[0.10]
        "
      >
        <svg className="size-full" preserveAspectRatio="none">
          <rect width="100%" height="100%" fill="url(#wellbore-pay)" />
        </svg>
      </div>

      {/* ================================================================
          2. CENTERED BACKGROUND WELLBORE ("backdrop" mode, & < xl mobile)
          Starts below Header+Telemetry (top-[116px]) so X-mas Tree is
          100% visible, and feeds cleanly into the bottom Reservoir.
         ================================================================ */}
      <div
        className={cn(
          "pointer-events-none absolute bottom-[220px] left-1/2 top-[92px] w-[200px] -translate-x-1/2 opacity-[0.9] sm:bottom-[250px] sm:top-[100px] sm:w-[220px]",
          wellMode === "side" && "xl:hidden",
        )}
      >
        <WellboreSchematic
          variant="backdrop"
          activeIndex={activeIndex}
          labels={labels}
        />
      </div>

      {/* ================================================================
          3. FORMATION HORIZON DEPTH MARKERS
         ================================================================ */}
      <div className="hidden md:block">
        <HorizonMarker
          top="25%"
          depth="~850 m"
          label={labels.strataUpper}
          tone="cyan"
        />
        <HorizonMarker
          top="52%"
          depth="~1,750 m"
          label={labels.strataMid}
          tone="emerald"
        />
        <HorizonMarker
          top="76%"
          depth="~2,650 m"
          label={labels.strataPay}
          tone="amber"
        />
      </div>

      {/* ================================================================
          3. BOTTOM RESERVOIR & PERFORATED LINER HORIZON (~3,250–3,400 m)
         ================================================================ */}
      <div
        className="
          absolute inset-x-0 bottom-0 h-[400px] opacity-85 sm:h-[460px]
          transition-opacity duration-700 motion-reduce:transition-none
          group-data-[zone=pay]/well:opacity-100
        "
      >
        {/* Warm Cambrian Ra hydrocarbon reservoir glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 90% at 54% 92%, rgba(245, 158, 11, 0.16), rgba(217, 119, 6, 0.06) 48%, transparent 78%)",
          }}
        />

        {/* Full-width realistic Cambrian Ra Anticline Reservoir (Gas Cap + Oil Zone + Aquifer) */}
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-x-0 bottom-0 h-full w-full"
        >
          <defs>
            {/* Anticline trap clip-path so Gas / Oil / Water sit cleanly inside the dome */}
            <clipPath id="anticline-trap-clip">
              <path d="M-60 230 Q 360 72 720 88 T 1500 226 L 1500 340 L -60 340 Z" />
            </clipPath>

            {/* Gas Cap gradient (emerald/cyan) */}
            <linearGradient id="reservoir-gas-cap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(16, 185, 129, 0.28)" />
              <stop offset="70%" stopColor="rgba(34, 211, 238, 0.14)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0.06)" />
            </linearGradient>

            {/* Oil Leg gradient (rich crude amber/gold) */}
            <linearGradient id="reservoir-oil-leg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 0.34)" />
              <stop offset="55%" stopColor="rgba(217, 119, 6, 0.24)" />
              <stop offset="100%" stopColor="rgba(146, 64, 14, 0.16)" />
            </linearGradient>

            {/* Water / Aquifer gradient */}
            <linearGradient id="reservoir-water-zone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(14, 116, 144, 0.20)" />
              <stop offset="100%" stopColor="rgba(7, 9, 13, 0.05)" />
            </linearGradient>

            {/* Sandstone pore stipple */}
            <pattern id="sandstone-pores" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="5" r="0.8" fill="rgba(251, 191, 36, 0.16)" />
              <circle cx="15" cy="9" r="0.7" fill="rgba(245, 158, 11, 0.12)" />
              <circle cx="9" cy="18" r="0.9" fill="rgba(16, 185, 129, 0.10)" />
              <circle cx="20" cy="20" r="0.6" fill="rgba(251, 191, 36, 0.14)" />
            </pattern>
          </defs>

          {/* Impermeable Cap Rock Seal above the anticline */}
          <path
            d="M-60 218 Q 360 58 720 74 T 1500 214 L 1500 0 L -60 0 Z"
            fill="url(#wellbore-caprock)"
            opacity="0.20"
          />

          {/* Layered Gas Cap / Oil Leg / Water Aquifer clipped inside the Cambrian Ra dome */}
          <g clipPath="url(#anticline-trap-clip)">
            {/* 1. Gas Cap (y: 80..152) */}
            <rect x="-60" y="70" width="1560" height="82" fill="url(#reservoir-gas-cap)" />
            {/* 2. Oil Pay Zone (y: 152..236) */}
            <rect x="-60" y="152" width="1560" height="84" fill="url(#reservoir-oil-leg)" />
            {/* 3. Formation Water / Aquifer (y: 236..340) */}
            <rect x="-60" y="236" width="1560" height="104" fill="url(#reservoir-water-zone)" />
            {/* Porous sandstone grain texture */}
            <rect x="-60" y="70" width="1560" height="270" fill="url(#sandstone-pores)" />

            {/* Gas-Oil Contact (GOC) */}
            <line
              x1="-60"
              y1="152"
              x2="1500"
              y2="152"
              stroke="rgba(16, 185, 129, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="8 5"
            />
            {/* Oil-Water Contact (OWC) */}
            <line
              x1="-60"
              y1="236"
              x2="1500"
              y2="236"
              stroke="rgba(34, 211, 238, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />
          </g>

          {/* Cap Rock Seal & Anticline Roof boundary */}
          <path
            d="M-60 230 Q 360 72 720 88 T 1500 226"
            fill="none"
            stroke="rgba(34, 211, 238, 0.38)"
            strokeWidth="1.5"
          />
          <path
            d="M-60 218 Q 360 58 720 74 T 1500 214"
            fill="none"
            stroke="rgba(34, 211, 238, 0.18)"
            strokeWidth="1"
            strokeDasharray="5 5"
          />
        </svg>

        {/* Reservoir fluid flow: realistic oil droplets in the Oil Zone & gas bubbles
            in the Gas Cap migrating toward the central wellbore intake (x = 560). */}
        <div
          className={cn(
            "relative mx-auto h-full max-w-5xl transition-[padding] duration-300",
            wellMode === "side" &&
              "well-content-shift xl:max-w-none xl:px-12",
          )}
        >
          <svg
            viewBox="0 0 1120 340"
            preserveAspectRatio="xMidYMax meet"
            className="absolute inset-x-0 bottom-0 h-full w-full"
          >
            <defs>
              <radialGradient id="central-intake-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(245, 158, 11, 0.48)" />
                <stop offset="50%" stopColor="rgba(16, 185, 129, 0.18)" />
                <stop offset="100%" stopColor="rgba(7, 9, 13, 0)" />
              </radialGradient>
            </defs>

            {/* Drawdown / drainage cone around central wellbore */}
            <ellipse
              cx="560"
              cy="192"
              rx="135"
              ry="64"
              fill="url(#central-intake-glow)"
            />

            {/* Oil droplets migrating horizontally through the Oil Leg (y ~165..222) into central wellbore */}
            {[
              { path: "M 130 210 Q 340 202 552 190", dur: "5.2s", begin: "0s", r: 3.2 },
              { path: "M 180 182 Q 370 184 552 178", dur: "4.6s", begin: "-1.5s", r: 2.7 },
              { path: "M 220 225 Q 390 214 552 200", dur: "5.6s", begin: "-2.8s", r: 3.4 },
              { path: "M 990 210 Q 780 202 568 190", dur: "5.2s", begin: "-0.8s", r: 3.2 },
              { path: "M 940 182 Q 750 184 568 178", dur: "4.6s", begin: "-2.2s", r: 2.7 },
              { path: "M 900 225 Q 730 214 568 200", dur: "5.6s", begin: "-3.4s", r: 3.4 },
            ].map((oil, i) => (
              <circle key={`oil-${i}`} r={oil.r} fill="rgba(245, 158, 11, 0.88)">
                <animateMotion dur={oil.dur} begin={oil.begin} repeatCount="indefinite" path={oil.path} />
              </circle>
            ))}

            {/* Gas bubbles rising gently inside the Gas Cap (y ~108..146) toward the crest/wellbore */}
            {[
              { path: "M 320 144 Q 440 128 552 126", dur: "3.8s", begin: "0s", r: 2.2 },
              { path: "M 380 132 Q 470 120 552 118", dur: "3.4s", begin: "-1.4s", r: 1.9 },
              { path: "M 800 144 Q 680 128 568 126", dur: "3.8s", begin: "-0.7s", r: 2.2 },
              { path: "M 740 132 Q 650 120 568 118", dur: "3.4s", begin: "-2.1s", r: 1.9 },
            ].map((gas, i) => (
              <circle key={`gas-${i}`} r={gas.r} fill="rgba(52, 211, 153, 0.85)">
                <animateMotion dur={gas.dur} begin={gas.begin} repeatCount="indefinite" path={gas.path} />
              </circle>
            ))}

            {/* Multiphase Oil + Gas production rising up into the site's central tubing */}
            {[
              { x: 556, dur: "2.2s", begin: "0s", color: "rgba(251, 191, 36, 0.95)", r: 3.0 },
              { x: 564, dur: "2.2s", begin: "-0.7s", color: "rgba(52, 211, 153, 0.9)", r: 2.2 },
              { x: 560, dur: "2.2s", begin: "-1.4s", color: "rgba(245, 158, 11, 0.95)", r: 3.2 },
            ].map((up, i) => (
              <circle key={`up-${i}`} cx={up.x} cy="195" r={up.r} fill={up.color}>
                <animate
                  attributeName="cy"
                  values="200;16"
                  dur={up.dur}
                  begin={up.begin}
                  repeatCount="indefinite"
                />
                <animate
                  attributeName="opacity"
                  values="0.25;1;0"
                  dur={up.dur}
                  begin={up.begin}
                  repeatCount="indefinite"
                />
              </circle>
            ))}
          </svg>

          {/* Clean localized micro-annotations for Gas Cap / Oil Zone / OWC */}
          <div className="pointer-events-none absolute inset-x-4 top-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-wider sm:inset-x-8">
            <span className="rounded border border-emerald-400/30 bg-[#07090d]/85 px-2 py-0.5 text-emerald-300/90 whitespace-nowrap">
              {locale === "ar" ? "قبة الغاز · Gas Cap (CH₄)" : "Gas Cap · GOC"}
            </span>
            <span className="rounded border border-cyan-400/25 bg-[#07090d]/85 px-2 py-0.5 text-cyan-300/80 whitespace-nowrap">
              {locale === "ar" ? "~3,250 م · طبقة الغطاء Cap Rock" : "~3,250 m · Cap Rock Seal"}
            </span>
          </div>

          <div className="well-content-shift absolute inset-x-0 bottom-[118px] sm:bottom-[130px]">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 font-mono text-[10px] tracking-wider sm:px-8">
              <div className="flex items-center gap-2">
                <span className="rounded border border-amber-400/35 bg-[#07090d]/85 px-2.5 py-0.5 text-amber-300/90 whitespace-nowrap">
                  {locale === "ar" ? "نطاق النفط · Oil Zone" : "Oil Pay Zone"}
                </span>
                <span className="hidden rounded border border-cyan-400/25 bg-[#07090d]/85 px-2 py-0.5 text-cyan-300/80 whitespace-nowrap sm:inline">
                  {locale === "ar" ? "تلامس نفط-ماء · OWC" : "OWC · Aquifer"}
                </span>
              </div>

              <span className="rounded border border-amber-500/40 bg-[#07090d]/90 px-2.5 py-0.5 text-amber-300 whitespace-nowrap">
                {labels.reservoir}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HorizonMarker({
  top,
  depth,
  label,
  tone,
}: {
  top: string;
  depth: string;
  label: string;
  tone: "cyan" | "emerald" | "amber";
}) {
  const toneClass =
    tone === "amber"
      ? "border-amber-400/25 text-amber-300/50"
      : tone === "emerald"
        ? "border-emerald-400/25 text-emerald-300/50"
        : "border-cyan-400/25 text-cyan-300/50";
  const tickClass =
    tone === "amber"
      ? "bg-amber-400/35"
      : tone === "emerald"
        ? "bg-emerald-400/35"
        : "bg-cyan-400/35";

  return (
    <div
      style={{ top }}
      className="absolute end-4 xl:end-8 flex -translate-y-1/2 items-center gap-2 font-mono text-[10px] tracking-wider"
    >
      <span
        className={`inline-flex items-center gap-1.5 rounded border bg-[#07090d]/85 px-2.5 py-0.5 backdrop-blur-[2px] ${toneClass}`}
      >
        <span className="tnum whitespace-nowrap font-semibold">{depth}</span>
        <span className="opacity-50">·</span>
        <span className="whitespace-nowrap">{label}</span>
      </span>
      <span className={`h-px w-5 shrink-0 ${tickClass}`} />
    </div>
  );
}
