"use client";

import { useId } from "react";
import { useLocale } from "@/components/site/providers";
import { cn } from "@/lib/utils";

export type WellboreLabels = {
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

const FALLBACK_LABELS: Record<"en" | "ar", WellboreLabels> = {
  en: {
    surface: "Surface · 0 m",
    xmasTree: "X-mas Tree",
    masterValves: "Master Valves",
    wingChoke: "Wing + Choke",
    wellhead: "Wellhead",
    surfaceCasing: '13-3/8" Casing',
    interCasing: '9-5/8" Casing',
    prodCasing: 'Casing 7"',
    tubing: '3-1/2" Tubing',
    scssv: "SCSSV",
    spm: "SPM",
    ssd: "SSD",
    packer: "Packer",
    linerHanger: "Liner Hanger",
    liner: '4-1/2" Liner',
    perforated: "Perforated",
    reservoir: "Reservoir",
    strataUpper: "Upper Sandstone",
    strataMid: "Shale / Limestone",
    strataPay: "Cambrian Ra",
  },
  ar: {
    surface: "السطح · 0 م",
    xmasTree: "X-mas Tree",
    masterValves: "صمامات رئيسية",
    wingChoke: "الجناح والخانق",
    wellhead: "رأس البئر",
    surfaceCasing: 'كيزين 13-3/8"',
    interCasing: 'كيزين 9-5/8"',
    prodCasing: 'كيزين 7"',
    tubing: 'توبين 3-1/2"',
    scssv: "SCSSV",
    spm: "SPM",
    ssd: "SSD",
    packer: "الباكر Packer",
    linerHanger: "Liner Hanger",
    liner: 'لاينر 4-1/2"',
    perforated: "مثقّب",
    reservoir: "المكمن Ra",
    strataUpper: "حجر رملي علوي",
    strataMid: "سجيل وحجر جيري",
    strataPay: "الكامبري Ra",
  },
};

function resolveLabels(
  labels: Partial<WellboreLabels> | undefined,
  locale: "en" | "ar",
): WellboreLabels {
  return {
    ...FALLBACK_LABELS[locale],
    ...(labels ?? {}),
  };
}

type LabelItem = {
  id: string;
  text: string;
  topPct: number;
  topPx?: number;
  stationIndex: number;
  tone: "amber" | "cyan" | "emerald" | "slate";
};

/**
 * Architectural SVG schematic of a Hassi Messaoud producing well completion
 * (`0%` Surface X-mas Tree down to `100%` Cambrian Ra Sandstone Reservoir).
 *
 * Uses a full-height vertical pipe backbone (`preserveAspectRatio="none"` with
 * `vectorEffect="non-scaling-stroke"`) paired with fixed-aspect-ratio mechanical
 * valve/packer/perforation assemblies anchored to the exact `x = 56` wellbore axis,
 * so flanges, circles, chevrons, and perforation tunnels stay razor-sharp at any
 * viewport height with zero vertical gaps.
 */
export function WellboreSchematic({
  activeIndex = 0,
  labels,
  onSelectStation,
  variant = "corridor",
}: {
  activeIndex?: number;
  labels?: Partial<WellboreLabels>;
  onSelectStation?: (stationIndex: number) => void;
  variant?: "corridor" | "backdrop";
}) {
  const { locale } = useLocale();
  const l = resolveLabels(labels, locale);
  const isBackdrop = variant === "backdrop";
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const cementId = `wb-cement-${rawUid}`;
  const dotsId = `wb-dots-${rawUid}`;
  const glowId = `wb-glow-${rawUid}`;
  const boreId = `wb-bore-${rawUid}`;

  const labelItems: LabelItem[] = [
    { id: "xmas", text: isBackdrop ? "X-mas Tree" : l.xmasTree, topPct: 3.2, topPx: 28, stationIndex: 0, tone: "emerald" },
    { id: "wellhead", text: isBackdrop ? "Wellhead" : l.wellhead, topPct: 10.0, topPx: 82, stationIndex: 0, tone: "cyan" },
    { id: "surf-csg", text: isBackdrop ? '13-3/8" Csg' : l.surfaceCasing, topPct: 17.5, stationIndex: 1, tone: "slate" },
    { id: "scssv", text: isBackdrop ? "SCSSV" : l.scssv, topPct: 24.5, stationIndex: 1, tone: "emerald" },
    { id: "tubing", text: isBackdrop ? '3-1/2" Tbg' : l.tubing, topPct: 32.5, stationIndex: 1, tone: "cyan" },
    { id: "spm", text: isBackdrop ? "SPM" : l.spm, topPct: 42.0, stationIndex: 2, tone: "cyan" },
    { id: "ssd", text: isBackdrop ? "SSD" : l.ssd, topPct: 54.0, stationIndex: 2, tone: "emerald" },
    { id: "prod-csg", text: isBackdrop ? '7" Casing' : l.prodCasing, topPct: 61.0, stationIndex: 3, tone: "slate" },
    { id: "packer", text: isBackdrop ? "Packer" : l.packer, topPct: 68.0, stationIndex: 3, tone: "amber" },
    { id: "hanger", text: isBackdrop ? "Liner Hgr" : l.linerHanger, topPct: 73.8, stationIndex: 3, tone: "amber" },
    { id: "liner", text: isBackdrop ? '4-1/2" Liner' : l.liner, topPct: 79.8, stationIndex: 4, tone: "amber" },
    { id: "perf", text: isBackdrop ? "Perforated" : l.perforated, topPct: 87.5, stationIndex: 4, tone: "amber" },
    { id: "res", text: isBackdrop ? "Reservoir" : l.reservoir, topPct: 95.5, stationIndex: 4, tone: "amber" },
  ];

  const zone0 = activeIndex === 0;
  const zone1 = activeIndex === 1;
  const zone2 = activeIndex === 2;
  const zone3 = activeIndex === 3;
  const zone4 = activeIndex === 4;

  return (
    <div
      aria-hidden={isBackdrop || undefined}
      className={cn(
        "relative h-full w-full select-none",
        isBackdrop ? "overflow-visible" : "overflow-hidden",
        isBackdrop && "pointer-events-none",
      )}
    >
      {/* Scoped reduced-motion-safe upward hydrocarbon flow animation */}
      <style>{`
        @keyframes wbFlowRise {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 28; }
        }
        @keyframes wbFlowOut {
          0% { stroke-dashoffset: 24; }
          100% { stroke-dashoffset: 0; }
        }
        .wb-flow-rise {
          animation: wbFlowRise 1.6s linear infinite;
        }
        .wb-flow-out {
          animation: wbFlowOut 1.4s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .wb-flow-rise,
          .wb-flow-out {
            animation: none;
          }
        }
      `}</style>

      {/* ====================================================================
          1. WELLBORE COLUMN (w-[112px] at start-0.5, axis at x = 56)
         ==================================================================== */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-y-0 w-[112px]",
          isBackdrop ? "left-1/2 -translate-x-1/2" : "start-0.5",
        )}
      >
        {/* Continuous Vertical Backbone SVG (y=92 flush with Wellhead base -> y=1000) */}
        <svg
          viewBox="0 92 112 908"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 top-[92px] h-[calc(100%-92px)] w-full"
        >
          <defs>
            {/* Cement sheath diagonal hatching */}
            <pattern
              id={cementId}
              width="6"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 8 L6 0 M-2 2 L2 -2 M4 10 L8 6"
                stroke="rgba(148,163,184,0.48)"
                strokeWidth="0.9"
              />
            </pattern>

            {/* Cambrian Ra porous sandstone reservoir fill */}
            <pattern
              id={dotsId}
              width="12"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="3" cy="3" r="0.9" fill="rgba(245,158,11,0.45)" />
              <circle cx="9" cy="6" r="0.7" fill="rgba(251,191,36,0.38)" />
              <circle cx="5" cy="11" r="0.8" fill="rgba(217,119,6,0.42)" />
            </pattern>

            <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(245,158,11,0.04)" />
              <stop offset="35%" stopColor="rgba(245,158,11,0.18)" />
              <stop offset="100%" stopColor="rgba(217,119,6,0.28)" />
            </linearGradient>

            <linearGradient id={boreId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(16,185,129,0.16)" />
              <stop offset="50%" stopColor="rgba(34,211,238,0.12)" />
              <stop offset="100%" stopColor="rgba(245,158,11,0.24)" />
            </linearGradient>
          </defs>

          {/* Subtle stratigraphic horizon bands inside the corridor column */}
          <rect
            x="4"
            y="112"
            width="104"
            height="268"
            fill="rgba(34,211,238,0.025)"
          />
          <line
            x1="4"
            y1="380"
            x2="108"
            y2="380"
            stroke="rgba(34,211,238,0.22)"
            strokeWidth="1"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="4"
            y="380"
            width="104"
            height="380"
            fill="rgba(148,163,184,0.025)"
          />
          <line
            x1="4"
            y1="760"
            x2="108"
            y2="760"
            stroke="rgba(245,158,11,0.32)"
            strokeWidth="1"
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />

          {/* Cambrian Ra Sandstone Reservoir zone (84–100%) */}
          <rect
            x="2"
            y="840"
            width="108"
            height="160"
            rx="4"
            fill={`url(#${glowId})`}
          />
          <rect
            x="2"
            y="840"
            width="108"
            height="160"
            fill={`url(#${dotsId})`}
            opacity={zone4 ? 0.95 : 0.72}
          />
          <line
            x1="2"
            y1="840"
            x2="110"
            y2="840"
            stroke="rgba(245,158,11,0.55)"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />

          {/* ================= CEMENT SHEATHS ================= */}
          {/* 13-3/8" Surface Casing cement (11%–24%) */}
          <rect x="16" y="110" width="6" height="130" fill={`url(#${cementId})`} />
          <rect x="90" y="110" width="6" height="130" fill={`url(#${cementId})`} />

          {/* 9-5/8" Intermediate Casing cement (24%–52%) */}
          <rect x="26" y="240" width="6" height="280" fill={`url(#${cementId})`} />
          <rect x="80" y="240" width="6" height="280" fill={`url(#${cementId})`} />

          {/* 7" Production Casing cement (52%–76%) */}
          <rect x="35" y="520" width="5" height="240" fill={`url(#${cementId})`} />
          <rect x="72" y="520" width="5" height="240" fill={`url(#${cementId})`} />

          {/* 4-1/2" Production Liner cement (76%–95%) */}
          <rect x="40" y="760" width="4" height="190" fill={`url(#${cementId})`} />
          <rect x="68" y="760" width="4" height="190" fill={`url(#${cementId})`} />

          {/* ================= TELESCOPING CASINGS ================= */}
          {/* 13-3/8" Surface Casing (9%–24%, starts inside wellhead) */}
          <line
            x1="22"
            y1="92"
            x2="22"
            y2="240"
            stroke="#94a3b8"
            strokeOpacity={zone1 ? 0.9 : 0.7}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="90"
            y1="92"
            x2="90"
            y2="240"
            stroke="#94a3b8"
            strokeOpacity={zone1 ? 0.9 : 0.7}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {/* Surface casing shoes */}
          <polygon points="18,240 22,240 22,231" fill="#94a3b8" fillOpacity="0.85" />
          <polygon points="94,240 90,240 90,231" fill="#94a3b8" fillOpacity="0.85" />

          {/* 9-5/8" Intermediate Casing (9%–52%) */}
          <line
            x1="32"
            y1="92"
            x2="32"
            y2="520"
            stroke="#22d3ee"
            strokeOpacity={zone1 || zone2 ? 0.85 : 0.62}
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="80"
            y1="92"
            x2="80"
            y2="520"
            stroke="#22d3ee"
            strokeOpacity={zone1 || zone2 ? 0.85 : 0.62}
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
          {/* Intermediate casing shoes */}
          <polygon points="28,520 32,520 32,511" fill="#22d3ee" fillOpacity="0.85" />
          <polygon points="84,520 80,520 80,511" fill="#22d3ee" fillOpacity="0.85" />

          {/* 7" Production Casing (9%–76%) */}
          <line
            x1="40"
            y1="92"
            x2="40"
            y2="760"
            stroke="#22d3ee"
            strokeOpacity={zone3 ? 0.95 : 0.78}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="72"
            y1="92"
            x2="72"
            y2="760"
            stroke="#22d3ee"
            strokeOpacity={zone3 ? 0.95 : 0.78}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {/* 7" Production casing shoes */}
          <polygon points="36,760 40,760 40,750" fill="#22d3ee" fillOpacity="0.9" />
          <polygon points="76,760 72,760 72,750" fill="#22d3ee" fillOpacity="0.9" />

          {/* 4-1/2" Production Liner (68%–95%, hung inside 7" casing) */}
          <line
            x1="44"
            y1="684"
            x2="44"
            y2="950"
            stroke="#f59e0b"
            strokeOpacity={zone3 || zone4 ? 0.95 : 0.8}
            strokeWidth="1.9"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="68"
            y1="684"
            x2="68"
            y2="950"
            stroke="#f59e0b"
            strokeOpacity={zone3 || zone4 ? 0.95 : 0.8}
            strokeWidth="1.9"
            vectorEffect="non-scaling-stroke"
          />
          {/* Liner float shoe / sump */}
          <path
            d="M44 950 L68 950 L65 957 L47 957 Z"
            fill="rgba(245,158,11,0.35)"
            stroke="#f59e0b"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />

          {/* ================= 3-1/2" PRODUCTION TUBING ================= */}
          {/* Tubing internal hydrocarbon bore */}
          <rect x="51" y="92" width="10" height="690" fill={`url(#${boreId})`} />
          {/* Tubing string walls (9%–78% down through packer into tailpipe) */}
          <line
            x1="50.5"
            y1="92"
            x2="50.5"
            y2="782"
            stroke={zone1 || zone2 ? "#34d399" : "#22d3ee"}
            strokeOpacity="0.92"
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="61.5"
            y1="92"
            x2="61.5"
            y2="782"
            stroke={zone1 || zone2 ? "#34d399" : "#22d3ee"}
            strokeOpacity="0.92"
            strokeWidth="1.8"
            vectorEffect="non-scaling-stroke"
          />
          {/* Tubing tailpipe bell-mouth / mule-shoe */}
          <path
            d="M49 782 L52.5 782 M59.5 782 L63 782"
            stroke="#f59e0b"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />

          {/* SCSSV Hydraulic Control Line along tubing (Wellhead 9% -> SCSSV 24%) */}
          <line
            x1="47.5"
            y1="96"
            x2="47.5"
            y2="240"
            stroke="#10b981"
            strokeOpacity="0.85"
            strokeWidth="1.3"
            strokeDasharray="4 2"
            vectorEffect="non-scaling-stroke"
          />

          {/* Upward hydrocarbon flow stream rising inside liner -> tubing -> tree */}
          <line
            x1="56"
            y1="925"
            x2="56"
            y2="92"
            stroke="#f59e0b"
            strokeOpacity="0.32"
            strokeWidth="2.2"
            vectorEffect="non-scaling-stroke"
          />
          <line
            x1="56"
            y1="925"
            x2="56"
            y2="92"
            stroke="#fbbf24"
            strokeOpacity="0.92"
            strokeWidth="2"
            strokeDasharray="5 9"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="wb-flow-rise"
          />
        </svg>

        {/* ====================================================================
            2. SURFACE CHRISTMAS TREE + WELLHEAD (top 0..96px, zero gap!)
           ==================================================================== */}
        <svg
          viewBox="0 0 112 96"
          preserveAspectRatio="xMidYMin meet"
          aria-label={`${l.xmasTree} — ${l.masterValves} · ${l.wingChoke} · ${l.wellhead}`}
          className={cn(
            "absolute inset-x-0 top-0 h-[96px] w-full transition-[filter] duration-300",
            zone0 && "drop-shadow-[0_0_10px_rgba(16,185,129,0.38)]",
          )}
        >
          {/* Ground datum horizon line at wellhead base */}
          <line
            x1="2"
            y1="93"
            x2="110"
            y2="93"
            stroke="rgba(34,211,238,0.5)"
            strokeWidth="1.2"
          />

          {/* Inner continuous flow bore up through tree & out production wing */}
          <path
            d="M56 95 V34 H96 L104 40"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeDasharray="4 8"
            strokeLinecap="round"
            className="wb-flow-out"
          />

          {/* Tree Cap + Pressure Gauge (top) */}
          <circle
            cx="56"
            cy="7"
            r="4.5"
            fill="#07090d"
            stroke="#f59e0b"
            strokeWidth="1.5"
          />
          <line x1="56" y1="7" x2="58.5" y2="4.5" stroke="#10b981" strokeWidth="1.3" />
          <rect
            x="49"
            y="12"
            width="14"
            height="3.5"
            rx="1"
            fill="#0d1117"
            stroke="#22d3ee"
            strokeWidth="1.3"
          />

          {/* Swab Valve */}
          <rect
            x="50"
            y="16.5"
            width="12"
            height="8.5"
            rx="1.5"
            fill="#07090d"
            stroke="#22d3ee"
            strokeWidth="1.5"
          />
          <path d="M52 18.5 L60 23 M60 18.5 L52 23" stroke="#10b981" strokeWidth="1.1" />
          {/* Bolted flange */}
          <line x1="47" y1="26.5" x2="65" y2="26.5" stroke="#94a3b8" strokeWidth="1.8" />

          {/* Tree Cross + Annulus Wing Valve (left) + Production Wing Valve & Choke (right) */}
          <line x1="20" y1="34" x2="92" y2="34" stroke="#22d3ee" strokeWidth="2" />
          {/* Annulus Wing Valve + handwheel (left) */}
          <rect
            x="24"
            y="29"
            width="11"
            height="10"
            rx="1.5"
            fill="#07090d"
            stroke="#22d3ee"
            strokeWidth="1.4"
          />
          <line x1="16" y1="34" x2="24" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="16" y1="29.5" x2="16" y2="38.5" stroke="#22d3ee" strokeWidth="1.8" />

          {/* Center Cross body */}
          <rect
            x="49"
            y="28.5"
            width="14"
            height="11"
            rx="1.5"
            fill="#07090d"
            stroke="#10b981"
            strokeWidth="1.6"
          />

          {/* Production Wing Valve + Adjustable Choke (right) */}
          <rect
            x="72"
            y="29"
            width="11"
            height="10"
            rx="1.5"
            fill="#07090d"
            stroke="#10b981"
            strokeWidth="1.5"
          />
          <path d="M83 31 L93 34 L83 37 Z" fill="#0d1117" stroke="#f59e0b" strokeWidth="1.4" />
          <circle cx="94.5" cy="34" r="3" fill="#07090d" stroke="#f59e0b" strokeWidth="1.4" />
          <path d="M97.5 34 H103 L106 41" fill="none" stroke="#f59e0b" strokeWidth="1.6" />

          {/* Bolted flange above Upper Master Valve */}
          <line x1="46" y1="41" x2="66" y2="41" stroke="#94a3b8" strokeWidth="1.8" />

          {/* Upper Master Valve + actuator */}
          <rect
            x="48.5"
            y="42.5"
            width="15"
            height="9.5"
            rx="1.5"
            fill="#07090d"
            stroke="#10b981"
            strokeWidth="1.6"
          />
          <line x1="39" y1="47.2" x2="48.5" y2="47.2" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="39" y1="43.5" x2="39" y2="51" stroke="#10b981" strokeWidth="1.8" />

          {/* Bolted flange */}
          <line x1="46" y1="53.5" x2="66" y2="53.5" stroke="#94a3b8" strokeWidth="1.8" />

          {/* Lower Master Valve + actuator */}
          <rect
            x="48.5"
            y="55"
            width="15"
            height="9.5"
            rx="1.5"
            fill="#07090d"
            stroke="#22d3ee"
            strokeWidth="1.6"
          />
          <line x1="63.5" y1="59.7" x2="73" y2="59.7" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="73" y1="56" x2="73" y2="63.5" stroke="#22d3ee" strokeWidth="1.8" />

          {/* Master-to-Wellhead bolted flange */}
          <rect
            x="42"
            y="66"
            width="28"
            height="3.5"
            rx="1"
            fill="#0d1117"
            stroke="#f59e0b"
            strokeWidth="1.4"
          />

          {/* Tubing Head Spool (Wellhead upper housing) */}
          <rect
            x="38"
            y="69.5"
            width="36"
            height="10.5"
            rx="1.5"
            fill="#07090d"
            stroke="#22d3ee"
            strokeWidth="1.6"
          />
          {/* Side tubing annulus outlets */}
          <line x1="32" y1="74.8" x2="38" y2="74.8" stroke="#94a3b8" strokeWidth="1.6" />
          <line x1="74" y1="74.8" x2="80" y2="74.8" stroke="#94a3b8" strokeWidth="1.6" />
          {/* Tubing hanger bowl inside spool */}
          <path d="M46 70.5 L50.5 78.5 H61.5 L66 70.5" fill="none" stroke="#f59e0b" strokeWidth="1.3" />

          {/* Casing Head Housing (Wellhead base resting on ground datum) */}
          <rect
            x="28"
            y="80"
            width="56"
            height="13"
            rx="1.5"
            fill="#07090d"
            stroke="#94a3b8"
            strokeWidth="1.7"
          />
          {/* Flange bolt ticks */}
          <line x1="33" y1="80" x2="33" y2="83.5" stroke="#22d3ee" strokeWidth="1.4" />
          <line x1="79" y1="80" x2="79" y2="83.5" stroke="#22d3ee" strokeWidth="1.4" />
          <line x1="22" y1="86.5" x2="28" y2="86.5" stroke="#94a3b8" strokeWidth="1.6" />
          <line x1="84" y1="86.5" x2="90" y2="86.5" stroke="#94a3b8" strokeWidth="1.6" />
        </svg>

        {/* ====================================================================
            3. DOWNHOLE COMPLETION ASSEMBLIES (fixed-aspect SVGs on x = 56)
           ==================================================================== */}

        {/* SCSSV (~24%) — Subsurface Safety Valve + flapper + control line port */}
        <svg
          viewBox="0 0 112 36"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[24.5%] h-9 w-full -translate-y-1/2 transition-[filter] duration-300",
            zone1 && "drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]",
          )}
        >
          <rect
            x="45.5"
            y="5"
            width="21"
            height="26"
            rx="2.5"
            fill="#07090d"
            stroke="#10b981"
            strokeWidth="1.7"
          />
          {/* Hydraulic actuator port on control line side */}
          <circle cx="47.5" cy="11" r="2.2" fill="#10b981" />
          {/* Open flapper gate */}
          <line x1="51" y1="24" x2="54" y2="12" stroke="#f59e0b" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="51" y1="18" x2="61" y2="18" stroke="rgba(16,185,129,0.45)" strokeWidth="1" strokeDasharray="2 2" />
        </svg>

        {/* SPM (~42%) — Side Pocket Mandrel (eccentric pocket for gas-lift valve) */}
        <svg
          viewBox="0 0 112 44"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[42%] h-11 w-full -translate-y-1/2 transition-[filter] duration-300",
            zone2 && "drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]",
          )}
        >
          {/* Eccentric side pocket housing bulging right */}
          <path
            d="M49 4 H63 L69.5 11 V33 L63 40 H49 Z"
            fill="#07090d"
            stroke="#22d3ee"
            strokeWidth="1.6"
          />
          {/* Full-bore tubing passage */}
          <line x1="50.5" y1="4" x2="50.5" y2="40" stroke="#34d399" strokeWidth="1.6" />
          <line x1="60.5" y1="4" x2="60.5" y2="40" stroke="rgba(34,211,238,0.45)" strokeWidth="1.1" strokeDasharray="3 2" />
          {/* Gas-lift / injection valve cartridge inside side pocket */}
          <rect
            x="62.5"
            y="14"
            width="4.5"
            height="16"
            rx="1.2"
            fill="rgba(16,185,129,0.3)"
            stroke="#10b981"
            strokeWidth="1.3"
          />
        </svg>

        {/* SSD (~54%) — Sliding Side Door (slotted circulation sleeve) */}
        <svg
          viewBox="0 0 112 38"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[54%] h-9 w-full -translate-y-1/2 transition-[filter] duration-300",
            zone2 && "drop-shadow-[0_0_8px_rgba(16,185,129,0.45)]",
          )}
        >
          <rect
            x="47"
            y="5"
            width="18"
            height="28"
            rx="2"
            fill="#07090d"
            stroke="#10b981"
            strokeWidth="1.6"
          />
          {/* Circulation port slots */}
          <rect x="49.5" y="10" width="3.2" height="7" rx="1" fill="#f59e0b" fillOpacity="0.8" />
          <rect x="59.3" y="10" width="3.2" height="7" rx="1" fill="#f59e0b" fillOpacity="0.8" />
          <rect x="49.5" y="21" width="3.2" height="7" rx="1" fill="#22d3ee" fillOpacity="0.8" />
          <rect x="59.3" y="21" width="3.2" height="7" rx="1" fill="#22d3ee" fillOpacity="0.8" />
        </svg>

        {/* Production Packer (~68%) — Elastomeric chevron seals + casing wall slips */}
        <svg
          viewBox="0 0 112 42"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[68%] h-10 w-full -translate-y-1/2 transition-[filter] duration-300",
            zone3 && "drop-shadow-[0_0_10px_rgba(245,158,11,0.55)]",
          )}
        >
          {/* Upper mechanical slips gripping 7" Production Casing (x=40..72) */}
          <path d="M40.5 7 L49 12 H40.5 Z" fill="#94a3b8" stroke="#f59e0b" strokeWidth="1" />
          <path d="M71.5 7 L63 12 H71.5 Z" fill="#94a3b8" stroke="#f59e0b" strokeWidth="1" />
          {/* Triple elastomeric seal chevrons sealing the annulus */}
          <rect
            x="40.5"
            y="13"
            width="31"
            height="16"
            rx="1.5"
            fill="rgba(245,158,11,0.28)"
            stroke="#f59e0b"
            strokeWidth="1.8"
          />
          <line x1="40.5" y1="18.3" x2="71.5" y2="18.3" stroke="#fbbf24" strokeWidth="1.2" />
          <line x1="40.5" y1="23.6" x2="71.5" y2="23.6" stroke="#fbbf24" strokeWidth="1.2" />
          {/* Lower slips */}
          <path d="M40.5 35 L49 30 H40.5 Z" fill="#94a3b8" stroke="#f59e0b" strokeWidth="1" />
          <path d="M71.5 35 L63 30 H71.5 Z" fill="#94a3b8" stroke="#f59e0b" strokeWidth="1" />
          {/* Tubing mandrel passing cleanly through packer */}
          <rect x="50.5" y="2" width="11" height="38" fill="#07090d" stroke="#22d3ee" strokeWidth="1.6" />
          <line x1="56" y1="2" x2="56" y2="40" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="4 6" />
        </svg>

        {/* Liner Hanger (~73.5%) — Overlapping inside 7" casing suspending 4-1/2" liner */}
        <svg
          viewBox="0 0 112 32"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[73.5%] h-8 w-full -translate-y-1/2 transition-[filter] duration-300",
            zone3 && "drop-shadow-[0_0_8px_rgba(245,158,11,0.45)]",
          )}
        >
          {/* Hanger slips between 7" casing (40..72) and 4-1/2" liner (44..68) */}
          <rect x="40.5" y="8" width="4" height="16" rx="1" fill="#f59e0b" fillOpacity="0.85" />
          <rect x="67.5" y="8" width="4" height="16" rx="1" fill="#f59e0b" fillOpacity="0.85" />
          <path d="M40.5 12 L44.5 16 L40.5 20 M71.5 12 L67.5 16 L71.5 20" fill="none" stroke="#07090d" strokeWidth="1.2" />
        </svg>

        {/* Perforated Interval & Reservoir Inflow (82%–93%) */}
        <svg
          viewBox="0 0 112 96"
          preserveAspectRatio="xMidYMid meet"
          className={cn(
            "absolute inset-x-0 top-[87.5%] h-[11%] w-full -translate-y-1/2 transition-[filter] duration-300",
            zone4 && "drop-shadow-[0_0_10px_rgba(245,158,11,0.55)]",
          )}
        >
          {[14, 30, 48, 66, 82].map((py, idx) => (
            <g key={py}>
              {/* Left perforation tunnel blasting through 4-1/2" liner & cement into Cambrian Ra */}
              <path
                d={`M44 ${py - 2.5} L18 ${py + (idx % 2 === 0 ? -1 : 1)} L44 ${py + 2.5} Z`}
                fill="rgba(245,158,11,0.45)"
                stroke="#fbbf24"
                strokeWidth="1.3"
              />
              {/* Left reservoir inflow arrow */}
              <path
                d={`M10 ${py + 3} Q15 ${py} 20 ${py}`}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.2"
              />
              {/* Right perforation tunnel */}
              <path
                d={`M68 ${py - 2.5} L94 ${py + (idx % 2 === 0 ? 1 : -1)} L68 ${py + 2.5} Z`}
                fill="rgba(245,158,11,0.45)"
                stroke="#fbbf24"
                strokeWidth="1.3"
              />
              {/* Right reservoir inflow arrow */}
              <path
                d={`M102 ${py + 3} Q97 ${py} 92 ${py}`}
                fill="none"
                stroke="#10b981"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* ====================================================================
          4. COMPACT ENGINEERING LABELS
          - Corridor mode: stacked at start-[114px] end-1.5 with jump buttons.
          - Backdrop mode: crisp pointer tags alternating left/right right
            beside each equipment piece inside the open center corridor.
         ==================================================================== */}
      {isBackdrop ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {labelItems.map((item, idx) => {
            const isRight = idx % 2 === 0;
            const toneClass =
              item.tone === "amber"
                ? "border-amber-500/45 bg-[#07090d]/90 text-amber-300"
                : item.tone === "emerald"
                  ? "border-emerald-400/45 bg-[#07090d]/90 text-emerald-300"
                  : item.tone === "cyan"
                    ? "border-cyan-400/45 bg-[#07090d]/90 text-cyan-300"
                    : "border-white/20 bg-[#07090d]/90 text-slate-300";

            const leaderColor =
              item.tone === "amber"
                ? "bg-amber-400/70"
                : item.tone === "emerald"
                  ? "bg-emerald-400/70"
                  : item.tone === "cyan"
                    ? "bg-cyan-400/70"
                    : "bg-white/35";

            return (
              <div
                key={item.id}
                style={{ top: item.topPx !== undefined ? `${item.topPx}px` : `${item.topPct}%` }}
                className={cn(
                  "absolute flex -translate-y-1/2 items-center gap-1",
                  isRight
                    ? "right-[calc(50%+16px)] flex-row-reverse lg:left-[calc(50%+18px)] lg:right-auto lg:flex-row"
                    : "right-[calc(50%+16px)] flex-row-reverse lg:right-[calc(50%+18px)]",
                )}
              >
                <span className={cn("h-px w-2 shrink-0 lg:w-2.5", leaderColor)} />
                <span
                  className={cn(
                    "whitespace-nowrap rounded border px-1 py-0.5 font-mono text-[7.5px] font-semibold leading-none shadow-sm lg:px-1.5 lg:text-[8.5px]",
                    toneClass,
                  )}
                >
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
      <div
        aria-hidden={!onSelectStation || undefined}
        className="pointer-events-none absolute inset-y-0 start-[114px] end-1.5"
      >
        {labelItems.map((item) => {
          const isActive = item.stationIndex === activeIndex;
          const toneClass = isBackdrop
            ? item.tone === "amber"
              ? "border-amber-500/20 bg-[#07090d]/45 text-amber-300/75"
              : item.tone === "emerald"
                ? "border-emerald-400/20 bg-[#07090d]/45 text-emerald-300/75"
                : item.tone === "cyan"
                  ? "border-cyan-400/20 bg-[#07090d]/45 text-cyan-300/75"
                  : "border-white/10 bg-[#07090d]/45 text-muted-foreground/75"
            : item.tone === "amber"
              ? isActive
                ? "border-amber-400/50 bg-amber-500/15 text-amber-200"
                : "border-amber-500/20 bg-[#0d1117]/70 text-amber-300/80"
              : item.tone === "emerald"
                ? isActive
                  ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-200"
                  : "border-emerald-400/20 bg-[#0d1117]/70 text-emerald-300/80"
                : item.tone === "cyan"
                  ? isActive
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-200"
                    : "border-cyan-400/20 bg-[#0d1117]/70 text-cyan-300/80"
                  : isActive
                    ? "border-white/30 bg-white/10 text-foreground"
                    : "border-white/10 bg-[#0d1117]/65 text-muted-foreground/85";

          const leaderColor =
            item.tone === "amber"
              ? "bg-amber-400/45"
              : item.tone === "emerald"
                ? "bg-emerald-400/45"
                : item.tone === "cyan"
                  ? "bg-cyan-400/45"
                  : "bg-white/25";

          const canInteract = Boolean(onSelectStation) && !isBackdrop;

          return (
            <div
              key={item.id}
              style={{ top: item.topPx !== undefined ? `${item.topPx}px` : `${item.topPct}%` }}
              className="absolute inset-x-0 flex -translate-y-1/2 items-center gap-1"
            >
              <span className={cn("h-px w-2 shrink-0", leaderColor)} />
              {canInteract ? (
                <button
                  type="button"
                  onClick={() => onSelectStation?.(item.stationIndex)}
                  className={cn(
                    "pointer-events-auto max-w-full cursor-pointer truncate rounded border px-1.5 py-0.5 text-start font-mono text-[9px] font-medium leading-none transition-colors duration-200 hover:border-amber-400/60 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 motion-reduce:transition-none",
                    toneClass,
                  )}
                >
                  {item.text}
                </button>
              ) : (
                <span
                  className={cn(
                    "max-w-full truncate rounded border px-1.5 py-0.5 text-start font-mono font-medium leading-none transition-colors duration-200 motion-reduce:transition-none",
                    isBackdrop ? "text-[8.5px]" : "text-[9px]",
                    toneClass,
                  )}
                >
                  {item.text}
                </span>
              )}
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
}
