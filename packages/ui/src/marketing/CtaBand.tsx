import type { ReactNode } from "react";
import { type BandPattern, BandPatternLayer } from "./band-pattern.tsx";
import { Section, type SectionProps } from "./Section.tsx";

export type { BandPattern };

export interface CtaBandProps extends Omit<
  SectionProps,
  "title" | "tone" | "children"
> {
  /** One headline, as an `h2`. */
  title: ReactNode;
  /** One or two sentences. */
  text?: ReactNode;
  /**
   * Two buttons at `size="xl"`: `variant="primary"`, then
   * `variant="inverse-outline"`.
   */
  actions: ReactNode;
  /**
   * A faint pattern behind the content, faded from the top centre. At most
   * one patterned band a page.
   */
  pattern?: BandPattern;
}

/** The last call to action, once a page, just above the footer. */
export function CtaBand({
  title,
  text,
  actions,
  pattern = "none",
  ...props
}: CtaBandProps) {
  return (
    <Section {...props}>
      <div className="relative overflow-hidden rounded-2xl bg-inverse px-6 py-12 text-center text-inverse-muted tablet:px-10 tablet:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 cta-glow"
        />
        <BandPatternLayer pattern={pattern} />
        <div className="relative flex flex-col items-center gap-4 focus-on-band">
          <h2 className="text-display-sm text-balance text-inverse tablet:text-display-md">
            {title}
          </h2>
          {text ? <p className="max-w-lead">{text}</p> : null}
          <div className="flex flex-wrap justify-center gap-2">{actions}</div>
        </div>
      </div>
    </Section>
  );
}
