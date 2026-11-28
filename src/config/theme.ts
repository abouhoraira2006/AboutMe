/**
 * ============================================================================
 * CENTRALIZED DARK-ONLY THEME SYSTEM — نظام الألوان الموحد (الوضع الداكن فقط)
 * ============================================================================
 *
 * [EN] How to customize the entire site's palette in seconds:
 *   1. Switch `ACTIVE_THEME_PRESET` below to any preset key in `THEME_PRESETS`
 *      (`"obsidian-petrol"`, `"seismic-copper"`, or `"blueprint-gold"`), OR
 *      adjust any hex / Vanta fog integer inside a preset.
 *   2. Mirror the active hex tokens at the top of `src/app/globals.css`
 *      (`:root, .dark`) so static CSS & Tailwind v4 utilities stay in sync
 *      without touching a single layout or component file.
 *   3. `Backdrop` (`src/components/site/backdrop.tsx`) reads `ACTIVE_THEME.fog`
 *      directly for the live WebGL Vanta.FOG scene.
 *
 * [AR] كيفية تغيير ألوان الموقع بالكامل بسهولة بدون تعديل التخطيط (Layout):
 *   1. غيّر قيمة `ACTIVE_THEME_PRESET` أدناه إلى أي نمط جاهز داخل `THEME_PRESETS`
 *      (`"obsidian-petrol"` أو `"seismic-copper"` أو `"blueprint-gold"`),
 *      أو عدّل قيم الألوان (Hex) وألوان الضباب ثلاثي الأبعاد (fog) مباشرة.
 *   2. حدّث المتغيرات المقابلة في أعلى ملف `src/app/globals.css` داخل
 *      `:root, .dark` لتحديث كامل الواجهة والبطاقات والخطوط فوراً.
 *   3. الخلفية الحية (`src/components/site/backdrop.tsx`) تقرأ `ACTIVE_THEME.fog`
 *      تلقائياً لضبط ألوان ضباب WebGL.
 * ============================================================================
 */

export type ThemePresetId =
  | "obsidian-petrol"
  | "seismic-copper"
  | "blueprint-gold";

export interface ThemeFogConfig {
  /** Primary bright accent swirl in Vanta.FOG (0xRRGGBB). */
  highlightColor: number;
  /** Secondary mid-layer cloud color (0xRRGGBB). */
  midtoneColor: number;
  /** Deep shadow/depth tone (0xRRGGBB). */
  lowlightColor: number;
  /** Canvas base backdrop matching `background` (0xRRGGBB). */
  baseColor: number;
}

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  /** Deep obsidian canvas background (#07090d). */
  background: string;
  /** Elevated obsidian card/terminal surface (#0d1117). */
  surface: string;
  /** Petroleum Engineering primary accent — Amber Gold (#f59e0b). */
  petrol: string;
  /** Petroleum Engineering secondary accent — Copper (#d97706). */
  petrolDeep: string;
  /** App Development primary accent — Emerald (#10b981). */
  dev: string;
  /** App Development secondary accent — Electric Cyan (#22d3ee). */
  devCyan: string;
  /** High-contrast primary ink (#f3f4f6). */
  text: string;
  /** Secondary muted ink (#9ca3af). */
  muted: string;
  /** Subtle structural border hex. */
  border: string;
  /** Live WebGL Vanta.FOG recipe. */
  fog: ThemeFogConfig;
}

/**
 * [EN] Change this single value to switch the entire site's theme preset.
 * [AR] غيّر هذا السطر فقط للتبديل بين أنماط الألوان الجاهزة للموقع بالكامل.
 */
export const ACTIVE_THEME_PRESET: ThemePresetId = "obsidian-petrol";

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  "obsidian-petrol": {
    id: "obsidian-petrol",
    label: "Obsidian Petrol × Dev",
    background: "#07090d",
    surface: "#0d1117",
    petrol: "#f59e0b",
    petrolDeep: "#d97706",
    dev: "#10b981",
    devCyan: "#22d3ee",
    text: "#f3f4f6",
    muted: "#9ca3af",
    border: "#222c3a",
    fog: {
      highlightColor: 0xf59e0b,
      midtoneColor: 0x064e3b,
      lowlightColor: 0x082f49,
      baseColor: 0x07090d,
    },
  },
  "seismic-copper": {
    id: "seismic-copper",
    label: "Seismic Copper",
    background: "#08090c",
    surface: "#101319",
    petrol: "#d97706",
    petrolDeep: "#b45309",
    dev: "#10b981",
    devCyan: "#06b6d4",
    text: "#f8fafc",
    muted: "#94a3b8",
    border: "#2a2520",
    fog: {
      highlightColor: 0xd97706,
      midtoneColor: 0x0f3d3e,
      lowlightColor: 0x111827,
      baseColor: 0x08090c,
    },
  },
  "blueprint-gold": {
    id: "blueprint-gold",
    label: "Blueprint Gold",
    background: "#060a12",
    surface: "#0b1220",
    petrol: "#fbbf24",
    petrolDeep: "#d97706",
    dev: "#22d3ee",
    devCyan: "#10b981",
    text: "#f1f5f9",
    muted: "#94a3b8",
    border: "#1e293b",
    fog: {
      highlightColor: 0xfbbf24,
      midtoneColor: 0x0e4f6e,
      lowlightColor: 0x09152b,
      baseColor: 0x060a12,
    },
  },
};

export const ACTIVE_THEME: ThemePreset = THEME_PRESETS[ACTIVE_THEME_PRESET];
