"use client";

import { useLocale } from "@/components/site/providers";

type StripZone = "upper" | "mid-upper" | "mid-lower" | "lower";

type StripItem = {
  code: string;
  desc: string;
  tone: "emerald" | "cyan" | "amber";
};

const STRIP_DATA: Record<
  "en" | "ar",
  Record<StripZone, { depth: string; title: string; items: StripItem[] }>
> = {
  en: {
    upper: {
      depth: "0 – 850 m",
      title: "Surface & Upper Completion",
      items: [
        { code: "X-mas Tree & Choke", desc: "Master & wing valves regulating surface flow", tone: "emerald" },
        { code: '13-3/8" Surface Casing', desc: "Isolates shallow formations & anchors wellhead", tone: "cyan" },
        { code: '3-1/2" Tubing', desc: "Primary vertical conduit for produced hydrocarbons", tone: "cyan" },
      ],
    },
    "mid-upper": {
      depth: "850 – 1,750 m",
      title: "Safety & Intermediate Casing",
      items: [
        { code: "SCSSV", desc: "Fail-safe subsurface safety valve controlled from surface", tone: "emerald" },
        { code: '9-5/8" Int. Casing', desc: "Protects wellbore integrity across Triassic shale", tone: "cyan" },
      ],
    },
    "mid-lower": {
      depth: "1,750 – 2,650 m",
      title: "Flow Control & Annular Seal",
      items: [
        { code: "SPM", desc: "Side Pocket Mandrel for gas-lift / chemical injection", tone: "cyan" },
        { code: "SSD", desc: "Sliding Side Door sleeve for circulation & zone access", tone: "emerald" },
        { code: "Production Packer", desc: "Seals casing-tubing annulus & directs flow up tubing", tone: "amber" },
      ],
    },
    lower: {
      depth: "2,650 – 3,400 m",
      title: "Liner & Reservoir Completion",
      items: [
        { code: '7" Prod. Casing', desc: "Main production barrier cemented to casing shoe", tone: "cyan" },
        { code: "Liner Hanger", desc: 'Suspends 4-1/2" liner inside 7" casing shoe', tone: "amber" },
        { code: '4-1/2" Perforated Liner', desc: "Perforation tunnels linking Cambrian Ra pay sand", tone: "amber" },
      ],
    },
  },
  ar: {
    upper: {
      depth: "0 – 850 م",
      title: "السطح والإكمال العلوي",
      items: [
        { code: "X-mas Tree & Choke", desc: "صمامات الأمان والجناح والخانق لتنظيم التدفق السطحي", tone: "emerald" },
        { code: 'Surface Casing 13-3/8"', desc: "تغليف سطحي لعزل الطبقات العليا وتثبيت رأس البئر", tone: "cyan" },
        { code: 'Production Tubing 3-1/2"', desc: "أنبوب الإنتاج الرئيسي لصعود النفط والغاز", tone: "cyan" },
      ],
    },
    "mid-upper": {
      depth: "850 – 1,750 م",
      title: "صمام الأمان والتغليف الوسطي",
      items: [
        { code: "SCSSV", desc: "صمام أمان تحت سطحي يُتحكم به من السطح للإغلاق الطارئ", tone: "emerald" },
        { code: 'Int. Casing 9-5/8"', desc: "تغليف وسطي يحمي البئر عبر طبقات السجيل الثلاثي", tone: "cyan" },
      ],
    },
    "mid-lower": {
      depth: "1,750 – 2,650 م",
      title: "معدات التحكم والعزل الحلقي",
      items: [
        { code: "SPM", desc: "مندل جانبي (Side Pocket Mandrel) للرفع بالغاز أو الحقن", tone: "cyan" },
        { code: "SSD", desc: "صمام التدوير (Sliding Side Door) للفتح والإغلاق الانتقائي", tone: "emerald" },
        { code: "Production Packer", desc: "يعزل الفراغ الحلقي ويجبر الإنتاج على الصعود عبر التوبين", tone: "amber" },
      ],
    },
    lower: {
      depth: "2,650 – 3,400 م",
      title: "اللاينر والتثقيب والمكمن",
      items: [
        { code: 'Prod. Casing 7"', desc: "أنبوب التغليف الإنتاجي المثبت بالإسمنت", tone: "cyan" },
        { code: "Liner Hanger", desc: 'معلّق يثبت بطانة 4-1/2" داخل حذاء الكيزين 7"', tone: "amber" },
        { code: 'Perforated Liner 4-1/2"', desc: "بطانة مثقبة تربط مكمن حاسي مسعود الكامبري Ra بالبئر", tone: "amber" },
      ],
    },
  },
};

export function WellboreStrip({ zone }: { zone: StripZone }) {
  const { locale, wellMode } = useLocale();
  if (wellMode === "hidden") return null;

  const data = STRIP_DATA[locale][zone];
  const isBackdrop = wellMode === "backdrop";

  const renderBadge = (item: StripItem) => {
    const badgeClass =
      item.tone === "amber"
        ? "border-amber-500/35 bg-amber-500/10 text-amber-300"
        : item.tone === "emerald"
          ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
          : "border-cyan-400/35 bg-cyan-400/10 text-cyan-300";

    return (
      <div key={item.code} className="flex items-start gap-2.5 text-start">
        <span
          className={`mt-0.5 shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10.5px] font-semibold whitespace-nowrap ${badgeClass}`}
        >
          {item.code}
        </span>
        <p className="text-xs leading-relaxed text-muted-foreground">
          {item.desc}
        </p>
      </div>
    );
  };

  if (isBackdrop) {
    const splitAt = Math.ceil(data.items.length / 2);
    const leftItems = data.items.slice(0, splitAt);
    const rightItems = data.items.slice(splitAt);

    return (
      <div
        aria-label={data.title}
        className="mx-auto w-full max-w-7xl px-5 py-3 sm:px-8"
      >
        <div className="grid items-stretch gap-4 lg:grid-cols-[1fr_180px_1fr] lg:gap-4 xl:grid-cols-[1fr_210px_1fr]">
          <div className="rounded-2xl border border-white/[0.08] bg-[#090d14]/88 px-4 py-3 backdrop-blur-md">
            <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-400/90">
                {data.title}
              </span>
              <span className="tnum rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10.5px] text-cyan-300/90 whitespace-nowrap">
                {data.depth}
              </span>
            </div>
            <div className="space-y-2">{leftItems.map(renderBadge)}</div>
          </div>

          <div aria-hidden="true" className="hidden lg:block" />

          <div className="flex flex-col justify-center rounded-2xl border border-white/[0.08] bg-[#090d14]/88 px-4 py-3 backdrop-blur-md">
            <div className="space-y-2">{rightItems.map(renderBadge)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label={data.title}
      className="mx-auto w-full max-w-5xl px-5 py-2 sm:px-8"
    >
      <div className="rounded-2xl border border-white/[0.08] bg-[#090d14]/82 px-4 py-3 backdrop-blur-md">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] pb-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-400/90">
            {data.title}
          </span>
          <span className="tnum rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10.5px] text-cyan-300/90 whitespace-nowrap">
            {data.depth}
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map(renderBadge)}
        </div>
      </div>
    </div>
  );
}
