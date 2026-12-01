"use client";

import { useEffect, useRef } from "react";
import { ACTIVE_THEME } from "@/config/theme";
import { useLocale } from "./providers";

/**
 * Fixed backdrop with 2 curated modes:
 *   1. "fog"       — Original Vanta.fog WebGL scene
 *   2. "telemetry" — Pro Petroleum × Dev hybrid: subtle engineering
 *                    coordinate grid + slow-drifting seismic contours
 *                    over deep obsidian with amber/emerald ambient glow.
 */

type VantaEffect = { destroy: () => void };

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
      scriptsPromise = null;
      throw error;
    });
  }
  return scriptsPromise;
}

function signalFog(ready: boolean) {
  const doc = document.documentElement;
  if (doc.hasAttribute("data-fog-signaled")) return;
  doc.setAttribute("data-fog-signaled", "");
  if (ready) {
    doc.setAttribute("data-fog-live", "");
  }
  doc.dispatchEvent(new CustomEvent(ready ? "fog-ready" : "fog-fail"));
}

/** Canvas 2D: Subtle seismic/geological contour hairlines for Telemetry mode. */
function TelemetryContours() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      pointerX = e.clientX / Math.max(1, window.innerWidth);
      pointerY = e.clientY / Math.max(1, window.innerHeight);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });

    const strokes = [
      { color: "rgba(245, 158, 11, 0.11)", width: 1.05 },
      { color: "rgba(16, 185, 129, 0.10)", width: 1.0 },
      { color: "rgba(34, 211, 238, 0.07)", width: 0.9 },
    ];

    const render = (time: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const t = reducedMotion ? 0 : time * 0.00028;
      const px = (pointerX - 0.5) * 22;
      const py = (pointerY - 0.5) * 14;
      const count = 11;

      for (let i = 0; i < count; i++) {
        const style = strokes[i % strokes.length];
        const baseY = (h / (count + 1)) * (i + 1) + py * ((i % 3) - 1) * 0.35;
        ctx.beginPath();
        ctx.strokeStyle = style.color;
        ctx.lineWidth = style.width;

        for (let x = -20; x <= w + 20; x += 20) {
          const nx = (x + px) * 0.0024;
          const wave1 = Math.sin(nx * 1.6 + t + i * 0.6) * 22;
          const wave2 = Math.cos(nx * 2.9 - t * 0.65 + i * 0.4) * 11;
          const y = baseY + wave1 + wave2;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!reducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />;
}

export function Backdrop() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const hostRef = useRef<HTMLDivElement>(null);
  const { bgMode } = useLocale();

  useEffect(() => {
    if (bgMode !== "fog") {
      signalFog(false);
      return;
    }

    const host = hostRef.current;
    if (!host) return;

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
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            if (cancelled) return;
            const canvas = host.querySelector("canvas");
            signalFog(!!canvas && canvas.width > 0 && canvas.height > 0);
          }),
        );
      } catch {
        signalFog(false);
      }
    };

    loadVanta(basePath)
      .then(() => {
        if (cancelled) return;
        init();
        observer = new MutationObserver(() => {
          if (!cancelled) init();
        });
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["class", "data-theme"],
        });
      })
      .catch(() => {
        signalFog(false);
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      effect?.destroy();
    };
  }, [basePath, bgMode]);

  return (
    <div aria-hidden className="backdrop">
      {bgMode === "fog" ? <div ref={hostRef} className="vanta-host" /> : null}

      {bgMode === "telemetry" ? (
        <div className="absolute inset-0 bg-[#07090d]">
          {/* Subtle engineering coordinate dot-grid */}
          <div
            className="absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(34,211,238,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.045) 1px, transparent 1px), radial-gradient(circle, rgba(245,158,11,0.16) 1px, transparent 1px)",
              backgroundSize: "56px 56px, 56px 56px, 56px 56px",
            }}
          />
          {/* Calm ambient amber/emerald/cyan reservoir glow */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 48% at 18% 16%, rgba(245,158,11,0.12), transparent 68%), radial-gradient(ellipse 60% 52% at 84% 58%, rgba(16,185,129,0.11), transparent 68%), radial-gradient(ellipse 65% 45% at 40% 92%, rgba(34,211,238,0.07), transparent 68%)",
            }}
          />
          {/* Fine geological / seismic contour waves */}
          <TelemetryContours />
        </div>
      ) : null}

      <div className="backdrop-scrim" />
    </div>
  );
}
