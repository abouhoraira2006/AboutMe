/**
 * ============================================================================
 * CENTRALIZED DARK-ONLY THEME SYSTEM — نظام الألوان الموحد (الوضع الداكن فقط)
 * ============================================================================
 *
 * [EN] Single source of truth for the entire site's visual palette:
 *   1. Change `ACTIVE_THEME_PRESET` below to any preset in `THEME_PRESETS`
 *      (`"obsidian-petrol"`, `"seismic-copper"`, or `"blueprint-gold"`), OR
 *      edit any hex / Vanta fog integer directly inside a preset.
 *   2. Doing so updates BOTH the full CSS palette (injected onto `<html>` via
 *      `themeCssVars()` in `src/app/layout.tsx`) AND the live WebGL Vanta.FOG
 *      scene (`ACTIVE_THEME.fog` in `src/components/site/backdrop.tsx`)
 *      automatically—without touching layout or mirroring hexes elsewhere.
 *
 * [AR] المصدر الوحيد المعتمد لألوان الموقع بالكامل:
 *   1. غيّر قيمة `ACTIVE_THEME_PRESET` أدناه إلى أي نمط جاهز داخل `THEME_PRESETS`
 *      (`"obsidian-petrol"` أو `"seismic-copper"` أو `"blueprint-gold"`),
 *      أو عدّل أي لون (Hex) أو قيمة ضباب (`fog`) داخل النمط مباشرة.
 *   2. هذا التغيير يحدّث تلقائياً كلاً من متغيرات CSS الكاملة للموقع (عبر
 *      `themeCssVars()` في `src/app/layout.tsx`) وخلفية الضباب الحية WebGL
 *      (`ACTIVE_THEME.fog` في `src/components/site/backdrop.tsx`) دون الحاجة
 *      لتعديل التخطيط أو نسخ الألوان يدوياً.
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

/** Converts a `#RGB` or `#RRGGBB` hex string into space-separated RGB channels (`"R G B"`). */
function hexToRgbTriplet(hex: string): string {
  const clean = hex.trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return "245 158 11";
  }
  const value = Number.parseInt(full, 16);
  return `${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255}`;
}

/** Converts a `0xRRGGBB` integer (Vanta fog color) into space-separated RGB channels. */
function intToRgbTriplet(color: number): string {
  return `${(color >> 16) & 255} ${(color >> 8) & 255} ${color & 255}`;
}

/**
 * Generates the complete CSS custom-property map from `theme` so updating
 * `ACTIVE_THEME_PRESET` or any preset hex updates the entire CSS layer automatically.
 */
export function themeCssVars(
  theme: ThemePreset = ACTIVE_THEME,
): Record<string, string> {
  const bgRgb = hexToRgbTriplet(theme.background);
  const surfaceRgb = hexToRgbTriplet(theme.surface);
  const petrolRgb = hexToRgbTriplet(theme.petrol);
  const devRgb = hexToRgbTriplet(theme.dev);
  const cyanRgb = hexToRgbTriplet(theme.devCyan);
  const borderRgb = hexToRgbTriplet(theme.border);
  const midtoneRgb = intToRgbTriplet(theme.fog.midtoneColor);

  return {
    "--background": theme.background,
    "--card": theme.surface,
    "--popover": theme.surface,
    "--sidebar": theme.background,
    "--paper": theme.background,
    "--paper-2": theme.surface,

    "--foreground": theme.text,
    "--card-foreground": theme.text,
    "--popover-foreground": theme.text,
    "--secondary-foreground": theme.text,
    "--sidebar-foreground": theme.text,
    "--sidebar-accent-foreground": theme.text,
    "--ink": theme.text,

    "--muted-foreground": theme.muted,
    "--ink-soft": theme.muted,

    "--primary": theme.petrol,
    "--primary-foreground": theme.background,
    "--sidebar-primary": theme.petrol,
    "--sidebar-primary-foreground": theme.background,
    "--sidebar-ring": theme.petrol,
    "--brand": theme.petrol,
    "--brand-strong": `color-mix(in oklab, ${theme.petrol} 82%, #ffffff 18%)`,
    "--brand-foreground": theme.background,
    "--petrol": theme.petrol,
    "--petrol-deep": theme.petrolDeep,
    "--dev": theme.dev,
    "--dev-cyan": theme.devCyan,

    "--ring": theme.devCyan,
    "--accent-foreground": `color-mix(in oklab, ${theme.dev} 78%, #ffffff 22%)`,
    "--gold": theme.petrol,
    "--pen": theme.petrol,
    "--pen-deep": theme.petrolDeep,
    "--rare": theme.devCyan,
    "--pink": theme.dev,

    "--chart-1": theme.petrol,
    "--chart-2": theme.dev,
    "--chart-3": theme.devCyan,
    "--chart-4": theme.petrolDeep,
    "--chart-5": theme.text,

    "--gloss-top": `color-mix(in oklab, ${theme.petrol} 82%, #ffffff 18%)`,
    "--gloss-bottom": theme.petrolDeep,
    "--grad-a": theme.petrol,
    "--grad-b": `color-mix(in oklab, ${theme.petrol} 78%, #ffffff 22%)`,
    "--grad-c": theme.dev,
    "--grad-d": theme.devCyan,

    "--brand-soft": `rgb(${petrolRgb} / 0.14)`,
    "--petrol-soft": `rgb(${petrolRgb} / 0.14)`,
    "--accent": `rgb(${devRgb} / 0.14)`,
    "--dev-soft": `rgb(${devRgb} / 0.14)`,
    "--pink-soft": `rgb(${devRgb} / 0.15)`,
    "--gold-soft": `rgb(${petrolRgb} / 0.16)`,
    "--rule": `rgb(${petrolRgb} / 0.22)`,
    "--aura": `rgb(${devRgb} / 0.22)`,
    "--glow-brand": `rgb(${petrolRgb} / 0.42)`,
    "--fog-halo": `rgb(${petrolRgb} / 0.34)`,
    "--fog-halo-soft": `rgb(${devRgb} / 0.22)`,
    "--halo-rest": `rgb(${petrolRgb} / 0.32)`,
    "--mist-glow": `rgb(${devRgb} / 0.20)`,
    "--mist-veil": `rgb(${midtoneRgb} / 0.26)`,
    "--mist-edge": `rgb(${bgRgb} / 0.94)`,
    "--spot-glow": `rgb(${cyanRgb} / 0.10)`,
    "--glass-tint": `rgb(${surfaceRgb} / 0.68)`,
    "--glass-fog-tint": `rgb(${midtoneRgb} / 0.34)`,
    "--border": `rgb(${borderRgb} / 0.72)`,
    "--sidebar-border": `rgb(${borderRgb} / 0.72)`,
    "--input": `rgb(${borderRgb} / 0.85)`,
  };
}
