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
          "pointer-events-none absolute bottom-[220px] end-1 top-[92px] w-[104px] opacity-90 sm:bottom-[250px] sm:end-2 sm:top-[100px] sm:w-[132px] lg:end-auto lg:left-1/2 lg:w-[200px] lg:-translate-x-1/2",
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

            {/* Gas Cap gradient (emerald/cyan vapor) */}
            <linearGradient id="reservoir-gas-cap" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(16, 185, 129, 0.30)" />
              <stop offset="65%" stopColor="rgba(34, 211, 238, 0.16)" />
              <stop offset="100%" stopColor="rgba(16, 185, 129, 0.08)" />
            </linearGradient>

            {/* Oil Leg gradient (viscous crude amber/gold) */}
            <linearGradient id="reservoir-oil-leg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(245, 158, 11, 0.36)" />
              <stop offset="50%" stopColor="rgba(217, 119, 6, 0.28)" />
              <stop offset="100%" stopColor="rgba(146, 64, 14, 0.20)" />
            </linearGradient>

            {/* Water / Aquifer gradient */}
            <linearGradient id="reservoir-water-zone" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(14, 116, 144, 0.22)" />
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
            {/* 1. Gas Cap (y: 70..152) */}
            <rect x="-60" y="70" width="1560" height="82" fill="url(#reservoir-gas-cap)" />
            {/* Animated shimmering gas vapor wave */}
            <path
              d="M -180 128 Q -90 118 0 128 T 180 128 T 360 128 T 540 128 T 720 128 T 900 128 T 1080 128 T 1260 128 T 1440 128 T 1620 128 L 1620 154 L -180 154 Z"
              fill="rgba(52, 211, 153, 0.10)"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                from="0 0"
                to="180 0"
                dur="7s"
                repeatCount="indefinite"
              />
            </path>

            {/* 2. Oil Pay Zone (y: 152..236) */}
            <rect x="-60" y="152" width="1560" height="84" fill="url(#reservoir-oil-leg)" />
            {/* Animated flowing crude oil liquid wave layers */}
            <path
              d="M -240 176 Q -120 166 0 176 T 240 176 T 480 176 T 720 176 T 960 176 T 1200 176 T 1440 176 T 1680 176 L 1680 238 L -240 238 Z"
              fill="rgba(245, 158, 11, 0.16)"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                from="0 0"
                to="240 0"
                dur="6s"
                repeatCount="indefinite"
              />
            </path>
            <path
              d="M -240 202 Q -120 192 0 202 T 240 202 T 480 202 T 720 202 T 960 202 T 1200 202 T 1440 202 T 1680 202 L 1680 238 L -240 238 Z"
              fill="rgba(217, 119, 6, 0.18)"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                from="240 0"
                to="0 0"
                dur="8.5s"
                repeatCount="indefinite"
              />
            </path>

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
              stroke="rgba(16, 185, 129, 0.5)"
              strokeWidth="1.2"
              strokeDasharray="8 5"
            />
            {/* Oil-Water Contact (OWC) */}
            <line
              x1="-60"
              y1="236"
              x2="1500"
              y2="236"
              stroke="rgba(34, 211, 238, 0.4)"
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

        {/* Reservoir fluid flow: smooth viscous crude oil & gas vapor
            flowing like real liquid into the central wellbore at x = 560. */}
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
              {/* Soft liquid glow & viscous oil gradient */}
              <radialGradient id="central-intake-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(245, 158, 11, 0.45)" />
                <stop offset="50%" stopColor="rgba(16, 185, 129, 0.14)" />
                <stop offset="100%" stopColor="rgba(7, 9, 13, 0)" />
              </radialGradient>

              <radialGradient id="oil-blob-grad" cx="40%" cy="40%" r="60%">
                <stop offset="0%" stopColor="rgba(251, 191, 36, 0.95)" />
                <stop offset="55%" stopColor="rgba(217, 119, 6, 0.78)" />
                <stop offset="100%" stopColor="rgba(180, 83, 9, 0)" />
              </radialGradient>

              <radialGradient id="gas-wisp-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(52, 211, 153, 0.65)" />
                <stop offset="60%" stopColor="rgba(34, 211, 238, 0.25)" />
                <stop offset="100%" stopColor="rgba(16, 185, 129, 0)" />
              </radialGradient>

              <linearGradient id="liquid-column-grad" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="rgba(245, 158, 11, 0.55)" />
                <stop offset="60%" stopColor="rgba(251, 191, 36, 0.35)" />
                <stop offset="100%" stopColor="rgba(16, 185, 129, 0.15)" />
              </linearGradient>

              {/* Subtle fluid blur so adjacent oil drops blend like viscous liquid */}
              <filter id="fluid-soft" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Drawdown / drainage funnel around central wellbore */}
            <ellipse
              cx="560"
              cy="184"
              rx="155"
              ry="62"
              fill="url(#central-intake-glow)"
            />

            {/* Continuous liquid oil & gas column rising smoothly into central wellbore */}
            <path
              d="M 526 210 Q 546 175 552 120 L 555 0 L 565 0 L 568 120 Q 574 175 594 210 Z"
              fill="url(#liquid-column-grad)"
              opacity="0.7"
            />

            {/* Viscous crude oil blobs flowing like liquid from left & right flanks into central funnel */}
            <g filter="url(#fluid-soft)">
              {[
                { path: "M 70 210 Q 320 202 548 188 Q 558 175 560 40", dur: "6.4s", begin: "0s", rx: 14, ry: 5.5 },
                { path: "M 110 184 Q 350 186 550 176 Q 558 164 560 32", dur: "5.8s", begin: "-2.1s", rx: 12, ry: 4.8 },
                { path: "M 160 224 Q 370 214 552 198 Q 559 180 560 50", dur: "6.8s", begin: "-4.2s", rx: 15, ry: 5.8 },
                { path: "M 1050 210 Q 800 202 572 188 Q 562 175 560 40", dur: "6.4s", begin: "-1.1s", rx: 14, ry: 5.5 },
                { path: "M 1010 184 Q 770 186 570 176 Q 562 164 560 32", dur: "5.8s", begin: "-3.2s", rx: 12, ry: 4.8 },
                { path: "M 960 224 Q 750 214 568 198 Q 561 180 560 50", dur: "6.8s", begin: "-5.1s", rx: 15, ry: 5.8 },
              ].map((oil, i) => (
                <ellipse key={`fluid-oil-${i}`} rx={oil.rx} ry={oil.ry} fill="url(#oil-blob-grad)">
                  <animateMotion
                    dur={oil.dur}
                    begin={oil.begin}
                    repeatCount="indefinite"
                    rotate="auto"
                    path={oil.path}
                  />
                </ellipse>
              ))}

              {/* Soft gas vapor wisps drifting in Gas Cap & rising with the oil */}
              {[
                { path: "M 280 138 Q 420 124 554 116 Q 559 90 560 12", dur: "5.2s", begin: "0s", rx: 10, ry: 3.5 },
                { path: "M 840 138 Q 700 124 566 116 Q 561 90 560 12", dur: "5.2s", begin: "-2.6s", rx: 10, ry: 3.5 },
                { path: "M 380 122 Q 470 112 556 104 Q 559 80 560 8", dur: "4.6s", begin: "-1.3s", rx: 8, ry: 3 },
                { path: "M 740 122 Q 650 112 564 104 Q 561 80 560 8", dur: "4.6s", begin: "-3.5s", rx: 8, ry: 3 },
              ].map((gas, i) => (
                <ellipse key={`fluid-gas-${i}`} rx={gas.rx} ry={gas.ry} fill="url(#gas-wisp-grad)">
                  <animateMotion
                    dur={gas.dur}
                    begin={gas.begin}
                    repeatCount="indefinite"
                    rotate="auto"
                    path={gas.path}
                  />
                </ellipse>
              ))}
            </g>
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
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 font-mono text-[9.5px] tracking-wider sm:px-8 sm:text-[10px]">
              <div className="flex items-center gap-2">
                <span className="rounded border border-amber-400/35 bg-[#07090d]/85 px-2 py-0.5 text-amber-300/90 whitespace-nowrap">
                  {locale === "ar" ? "نطاق النفط · Oil Zone" : "Oil Pay Zone"}
                </span>
                <span className="hidden rounded border border-cyan-400/25 bg-[#07090d]/85 px-2 py-0.5 text-cyan-300/80 whitespace-nowrap sm:inline">
                  {locale === "ar" ? "تلامس نفط-ماء · OWC" : "OWC · Aquifer"}
                </span>
              </div>

              {/* Live Pressure & Production Rate Telemetry */}
              <div
                dir="ltr"
                className="tnum inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-[#07090d]/90 px-3 py-0.5 text-[9.5px] shadow-[0_0_16px_rgba(245,158,11,0.12)] sm:text-[10px]"
              >
                <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.85)]" />
                <span className="font-semibold text-amber-300 whitespace-nowrap">
                  Pr 355 bar
                </span>
                <span className="text-white/25">·</span>
                <span className="font-semibold text-amber-200 whitespace-nowrap">
                  4,820 BOPD
                </span>
                <span className="hidden text-white/25 sm:inline">·</span>
                <span className="hidden text-emerald-300/90 whitespace-nowrap sm:inline">
                  GOR 720 scf/bbl
                </span>
                <span className="hidden text-white/25 md:inline">·</span>
                <span className="hidden text-cyan-300/85 whitespace-nowrap md:inline">
                  Choke 32/64&quot;
                </span>
              </div>

              <span className="max-w-full truncate rounded border border-amber-500/40 bg-[#07090d]/90 px-2 py-0.5 text-amber-300">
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
