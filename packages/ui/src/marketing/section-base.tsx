// Internal: not exported from the package entry. `Section` is the public form.
import type { ComponentPropsWithRef } from "react";
import { cn } from "../lib/cn.ts";
import { type BandPattern, BandPatternLayer } from "./band-pattern.tsx";

export type SectionTone = "default" | "subtle" | "inverse";

const TONES: Record<SectionTone, string> = {
  default: "bg-default text-default",
  subtle: "bg-subtle text-default",
  inverse: "relative overflow-hidden bg-inverse text-inverse-muted",
};

export interface SectionBaseProps extends ComponentPropsWithRef<"section"> {
  tone?: SectionTone;
  /** On `tone="inverse"` only: the StatsBand's optional pattern. */
  pattern?: BandPattern;
}

export function SectionBase({
  tone = "default",
  pattern = "none",
  className,
  children,
  ...props
}: SectionBaseProps) {
  return (
    <section
      className={cn(
        "px-margin-mobile py-16 font-sans text-md tablet:px-margin-tablet tablet:py-20 desktop:px-margin-desktop desktop:py-24",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {tone === "inverse" ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 band-glow"
          />
          <BandPatternLayer pattern={pattern} />
        </>
      ) : null}
      <div
        className={cn(
          "mx-auto max-w-marketing",
          tone === "inverse" && "relative focus-on-band",
        )}
      >
        {children}
      </div>
    </section>
  );
}
