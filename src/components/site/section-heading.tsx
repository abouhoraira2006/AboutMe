"use client";

import { CurveTrace } from "@/components/log/curve-trace";
import { BlurText } from "@/components/ui/blur-text";
import { useLocale } from "./providers";
import { Reveal } from "./reveal";

type SectionHeadingProps = {
  headingId: string;
  kicker: string;
  title: string;
  sub?: string;
  /** Editorial section index (1-based), rendered as a tabular 01/02... */
  index?: number;
};

/**
 * Shared section opener: pairs a subtle well-log index badge and horizontal
 * CurveTrace accent (on sm+ screens) with the centered kicker, bold display
 * title, and optional lead sentence.
 */
export function SectionHeading({
  headingId,
  kicker,
  title,
  sub,
  index,
}: SectionHeadingProps) {
  const { wellMode } = useLocale();
  const isBackdrop = wellMode === "backdrop";

  return (
    <Reveal
      className={
        isBackdrop
          ? "mb-10 text-center lg:mb-12 lg:max-w-[calc(50%-110px)] lg:text-start"
          : "mb-10 text-center sm:mb-14"
      }
    >
      <div
        className={
          isBackdrop
            ? "inline-flex flex-col items-center gap-2.5 lg:items-start"
            : "inline-flex flex-col items-center gap-2.5"
        }
      >
        {index ? (
          <div
            aria-hidden="true"
            className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/[0.08] px-3 py-0.5 font-mono text-[11px] font-medium tracking-[0.14em] text-amber-400"
          >
            <span className="size-1.5 rounded-full bg-amber-400" />
            <span className="tnum">LOG-{String(index).padStart(2, "0")}</span>
            <span className="hidden h-3.5 w-9 items-center justify-center overflow-hidden sm:inline-flex">
              <CurveTrace
                variant={index}
                width={14}
                height={36}
                className="-rotate-90 text-amber-400/80"
              />
            </span>
          </div>
        ) : null}

        <p className="kicker">
          {index ? (
            <span className="tnum opacity-65">{String(index).padStart(2, "0")}</span>
          ) : null}
          {kicker}
        </p>
      </div>

      <h2
        id={headingId}
        className="mt-4 text-balance font-display text-[clamp(2.1rem,4.6vw,3.1rem)] font-bold leading-[1.12] tracking-[-0.022em]"
      >
        <BlurText text={title} delay={70} />
      </h2>

      {sub ? (
        <p
          className={
            isBackdrop
              ? "mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg lg:mx-0"
              : "mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          }
        >
          <BlurText text={sub} delay={26} />
        </p>
      ) : null}
    </Reveal>
  );
}
