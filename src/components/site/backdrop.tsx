"use client";

import { useEffect, useRef } from "react";
import { ACTIVE_THEME } from "@/config/theme";

/**
 * Fixed backdrop: a living Vanta.fog WebGL scene (three.js r134 +
 * vanta.fog, both vendored under /vendor so the site stays self-hosted
 * and CSP-clean) drifting behind the whole page, driven by
 * `ACTIVE_THEME.fog` from `src/config/theme.ts` (dark-only obsidian
 * with subtle amber gold, emerald, and deep navy currents),
 *
 * with blurFactor 0.55, speed 0.90, zoom 1.10, mouse and touch controls
 * on, gyro off. The fog follows the pointer, so the background itself is
 * an interactive layer.
 *
 * There is NO static image anywhere: the base layer under the canvas is
 * a pure-CSS fog gradient (see .backdrop in globals.css), so the page
 * never shows a frozen artwork that a canvas later swaps out. The scene
 * scripts are preloaded in <head> and start initializing the moment
 * hydration runs - DURING the loader, which is transparent glass - and
 * the canvas fades in over the gradient the instant its first frame is
 * rendered (data-fog-live), so the visitor literally watches the fog
 * come alive. No-WebGL, no-JS, and reduced-motion visitors simply keep
 * the gradient, and a dark scrim over both keeps text contrast sharp.
 */

type VantaEffect = { destroy: () => void };

/* Loads the vendored bundles once per page, three before vanta (vanta
   expects a global THREE). Cached so a re-init never refetches. */
let scriptsPromise: Promise<void> | null = null;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.head.querySelector<HTMLScriptElement>(
      `script[src="${src}"]`,
    );
    if (existing) {
      if (existing.dataset.loaded === "1") return resolve();
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(src)), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "1";
        resolve();
      },
      { once: true },
    );
    script.addEventListener("error", () => reject(new Error(src)), { once: true });
    document.head.appendChild(script);
  });
}

function loadVanta(basePath: string) {
  if (!scriptsPromise) {
    scriptsPromise = (async () => {
      await loadScript(`${basePath}/vendor/three.r134.min.js`);
      await loadScript(`${basePath}/vendor/vanta.fog.min.js`);
    })().catch((error) => {
      /* Reset so a later theme flip can retry (e.g. transient offline). */
      scriptsPromise = null;
      throw error;
    });
  }
  return scriptsPromise;
}

export function Backdrop() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const hostRef = useRef<HTMLDivElement>(null);

  /* The loader screens the site until the living fog has actually
     RENDERED, so the first thing visitors see is the finished scene.
     These signals tell it when that happened (or never will: reduced
     motion/transparency visitors, WebGL failures, unreachable scripts).
     Signaled at most once per page; the theme-flip re-init stays
     silent. */
  const signalFog = (ready: boolean) => {
    const doc = document.documentElement;
    if (doc.hasAttribute("data-fog-signaled")) return;
    doc.setAttribute("data-fog-signaled", "");
    if (ready) {
      /* Separate flag, set ONLY on a real rendered frame: the CSS fades
         the canvas in over the gradient base (a hard canvas pop would
         be its own swap, exactly what this backdrop must avoid). */
      doc.setAttribute("data-fog-live", "");
    }
    doc.dispatchEvent(new CustomEvent(ready ? "fog-ready" : "fog-fail"));
  };

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    /* The living scene only exists for visitors who can enjoy it. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      signalFog(false);
      return;
    }
    if (window.matchMedia("(prefers-reduced-transparency: reduce)").matches) {
      signalFog(false);
      return;
    }

    let cancelled = false;
    let effect: VantaEffect | null = null;
    let observer: MutationObserver | null = null;
    let activeFogKey = "";

    const init = () => {
      const w = window as typeof window & {
        VANTA?: { FOG?: (options: Record<string, unknown>) => VantaEffect };
      };
      if (!w.VANTA?.FOG) return;
      const fog = ACTIVE_THEME.fog;
      const nextKey = `${fog.highlightColor}-${fog.midtoneColor}-${fog.lowlightColor}-${fog.baseColor}`;
      if (effect && activeFogKey === nextKey) return;
      activeFogKey = nextKey;
      try {
        effect?.destroy();
        effect = w.VANTA.FOG({
          el: host,
          mouseControls: true,
          touchControls: true,
          gyroControls: false,
          minHeight: 200.0,
          minWidth: 200.0,
          blurFactor: 0.55,
          speed: 0.9,
          zoom: 1.1,
          ...fog,
        });
        /* Vanta draws its first frame on its own animation loop: after
           two of our frames the canvas has size AND paint, which is
           exactly what the loader is waiting for. */
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (cancelled) return;
            const canvas = host.querySelector("canvas");
            signalFog(!!canvas && canvas.width > 0 && canvas.height > 0);
          }),
        );
      } catch {
        /* WebGL unavailable: the CSS fog gradient stays as the page. */
        signalFog(false);
      }
    };

    loadVanta(basePath)
      .then(() => {
        if (cancelled) return;
        init();
        /* Keep document class/theme mutations observed cleanly; init()
           no-ops unless the active fog recipe changes. */
        observer = new MutationObserver(() => {
          if (!cancelled) init();
        });
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class", "data-theme"],
        });
      })
      .catch(() => {
        /* Scripts unreachable: the CSS fog gradient stays as the page. */
        signalFog(false);
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      effect?.destroy();
    };
  }, [basePath]);

  return (
    <div aria-hidden className="backdrop">
      <div ref={hostRef} className="vanta-host" />
      <div className="backdrop-scrim" />
    </div>
  );
}
