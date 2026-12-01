"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import {
  defaultLocale,
  dictionaryFor,
  dirFor,
  isLocale,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

export type WellMode = "backdrop" | "side" | "hidden";
export type BgMode = "fog" | "telemetry";

const WELL_MODES: readonly WellMode[] = ["backdrop", "side", "hidden"];
const DEFAULT_WELL_MODE: WellMode = "backdrop";

const BG_MODES: readonly BgMode[] = ["fog", "telemetry"];
const DEFAULT_BG_MODE: BgMode = "telemetry";

function isWellMode(value: unknown): value is WellMode {
  return typeof value === "string" && (WELL_MODES as readonly string[]).includes(value);
}

function isBgMode(value: unknown): value is BgMode {
  return typeof value === "string" && (BG_MODES as readonly string[]).includes(value);
}

type LocaleContextValue = {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  wellMode: WellMode;
  setWellMode: (mode: WellMode) => void;
  cycleWellMode: () => void;
  bgMode: BgMode;
  setBgMode: (mode: BgMode) => void;
  cycleBgMode: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

/* The locale, wellMode, and bgMode live on document.documentElement as the
   single source of truth. The bootstrap scripts in the document head set them
   before first paint from storage or defaults, and they are read here as
   external stores, so no state is duplicated inside React. */
let listeners: Array<() => void> = [];
let wellModeListeners: Array<() => void> = [];
let bgModeListeners: Array<() => void> = [];

function subscribeLocale(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((item) => item !== listener);
  };
}

function getLocaleSnapshot(): Locale {
  const current = document.documentElement.lang;
  return isLocale(current) ? current : defaultLocale;
}

function getServerLocaleSnapshot(): Locale {
  return defaultLocale;
}

function subscribeWellMode(listener: () => void) {
  wellModeListeners.push(listener);
  return () => {
    wellModeListeners = wellModeListeners.filter((item) => item !== listener);
  };
}

function getWellModeSnapshot(): WellMode {
  const current = document.documentElement.dataset.wellMode;
  return isWellMode(current) ? current : DEFAULT_WELL_MODE;
}

function getServerWellModeSnapshot(): WellMode {
  return DEFAULT_WELL_MODE;
}

function subscribeBgMode(listener: () => void) {
  bgModeListeners.push(listener);
  return () => {
    bgModeListeners = bgModeListeners.filter((item) => item !== listener);
  };
}

function getBgModeSnapshot(): BgMode {
  const current = document.documentElement.dataset.bgMode;
  return isBgMode(current) ? current : DEFAULT_BG_MODE;
}

function getServerBgModeSnapshot(): BgMode {
  return DEFAULT_BG_MODE;
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getServerLocaleSnapshot);
  const wellMode = useSyncExternalStore(
    subscribeWellMode,
    getWellModeSnapshot,
    getServerWellModeSnapshot,
  );
  const bgMode = useSyncExternalStore(
    subscribeBgMode,
    getBgModeSnapshot,
    getServerBgModeSnapshot,
  );

  const setLocale = useCallback((next: Locale) => {
    try {
      localStorage.setItem("locale", next);
    } catch {
      /* storage unavailable, the choice lives for this visit only */
    }
    document.documentElement.lang = next;
    document.documentElement.dir = dirFor(next);
    for (const listener of listeners) {
      listener();
    }
  }, []);

  const setWellMode = useCallback((mode: WellMode) => {
    try {
      localStorage.setItem("well-mode", mode);
    } catch {
      /* storage unavailable, the choice lives for this visit only */
    }
    document.documentElement.dataset.wellMode = mode;
    for (const listener of wellModeListeners) {
      listener();
    }
  }, []);

  const cycleWellMode = useCallback(() => {
    const current = getWellModeSnapshot();
    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1280;
    const next: WellMode = isDesktop
      ? current === "backdrop"
        ? "side"
        : current === "side"
          ? "hidden"
          : "backdrop"
      : current === "backdrop" || current === "side"
        ? "hidden"
        : "backdrop";
    setWellMode(next);
  }, [setWellMode]);

  const setBgMode = useCallback((mode: BgMode) => {
    try {
      localStorage.setItem("bg-mode", mode);
    } catch {
      /* storage unavailable, the choice lives for this visit only */
    }
    document.documentElement.dataset.bgMode = mode;
    for (const listener of bgModeListeners) {
      listener();
    }
  }, []);

  const cycleBgMode = useCallback(() => {
    const current = getBgModeSnapshot();
    setBgMode(current === "fog" ? "telemetry" : "fog");
  }, [setBgMode]);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: dirFor(locale),
      t: dictionaryFor(locale),
      setLocale,
      wellMode,
      setWellMode,
      cycleWellMode,
      bgMode,
      setBgMode,
      cycleBgMode,
    }),
    [locale, setLocale, wellMode, setWellMode, cycleWellMode, bgMode, setBgMode, cycleBgMode],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }
  return ctx;
}
