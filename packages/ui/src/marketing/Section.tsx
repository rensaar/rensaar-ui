import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../lib/cn.ts";

export type SectionTone = "default" | "subtle" | "inverse";

const TONES: Record<SectionTone, string> = {
  default: "bg-default text-default",
  subtle: "bg-subtle text-default",
  inverse: "relative overflow-hidden bg-inverse text-inverse-muted",
};

export interface SectionProps extends ComponentPropsWithRef<"section"> {
  /**
   * The ground. Alternate `default` and `subtle` down a page, with one
   * `inverse` band.
   */
  tone?: SectionTone;
}

/**
 * One band of a marketing page: full width, with the page's margins, the
 * vertical space for the viewport and its content at most 1200px wide. The
 * other blocks are built on it; use it directly for a section of your own.
 */
export function Section({
  tone = "default",
  className,
  children,
  ...props
}: SectionProps) {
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
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 band-glow"
        />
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

/** A section's title and the words around it, which most blocks take. */
export interface SectionHeadingProps {
  /** A few words over the title: "Pricing". */
  eyebrow?: ReactNode;
  /** The section's title, as an `h2`. */
  title: ReactNode;
  /** One or two sentences under it. */
  lead?: ReactNode;
}

export interface SectionHeadProps
  extends
    Omit<ComponentPropsWithRef<"div">, "title" | "children">,
    SectionHeadingProps {
  align?: "start" | "center";
  /** On a section with `tone="inverse"`. */
  inverse?: boolean;
}

/** The eyebrow, title and lead at the top of a `Section`. */
export function SectionHead({
  eyebrow,
  title,
  lead,
  align = "start",
  inverse = false,
  className,
  ...props
}: SectionHeadProps) {
  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-3 max-w-section-head-measure",
        align === "center" && "mx-auto items-center text-center",
        className,
      )}
      {...props}
    >
      {eyebrow ? (
        <p
          className={cn(
            "text-eyebrow",
            inverse ? "text-brand-text-inverse" : "text-brand-text",
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={cn(
          "text-display-sm text-balance tablet:text-display-md",
          inverse ? "text-inverse" : "text-strong",
        )}
      >
        {title}
      </h2>
      {lead ? (
        <p
          className={cn(
            "max-w-lead text-xl text-pretty tablet:text-lead",
            inverse ? "text-inverse-muted" : "text-muted",
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}
