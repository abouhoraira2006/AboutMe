"use client";

import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";
import { Backdrop } from "@/components/site/backdrop";
import { CursorAura } from "@/components/site/cursor-aura";
import { useLocale } from "@/components/site/providers";

export default function NotFound() {
  const { locale } = useLocale();
  const isAr = locale === "ar";

  return (
    <>
      <Backdrop />
      <CursorAura />
      <div aria-hidden className="grain" />
      <main className="relative z-10 flex min-h-screen items-center justify-center px-5 py-16 sm:px-8">
        <div className="lg relative w-full max-w-lg overflow-hidden rounded-[28px] border border-white/10 p-8 text-center sm:p-12">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-1/4 -top-24 h-44 rounded-full bg-amber-500/12 blur-3xl"
          />

          <div className="relative flex flex-col items-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.18em] text-amber-300">
              <Compass className="size-3.5" aria-hidden />
              <span>{isAr ? "سجل البئر · 404" : "WELL LOG · 404"}</span>
            </span>

            <h1 className="mt-6 bg-gradient-to-br from-amber-300 via-amber-400 to-emerald-400 bg-clip-text font-display text-7xl font-extrabold tracking-tight text-transparent sm:text-8xl">
              404
            </h1>

            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {isAr ? "بئر جاف — الصفحة غير موجودة" : "Dry Hole — Zone Not Found"}
            </h2>

            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {isAr
                ? "المسار أو العمق الذي طلبته غير مسجل في هذا البئر. ارجع إلى السطح لمتابعة التصفح."
                : "The route or depth you requested isn't logged in this wellbore. Return to the surface to continue exploring."}
            </p>

            <div className="mt-8">
              <Link
                href="/"
                className="btn-glossy press inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold"
              >
                <ArrowLeft className="size-4 rtl:rotate-180" aria-hidden />
                <span>{isAr ? "العودة إلى السطح" : "Return to Surface"}</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
