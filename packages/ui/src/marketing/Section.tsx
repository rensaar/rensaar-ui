import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../lib/cn.ts";
import { SectionBase, type SectionTone } from "./section-base.tsx";

export type { SectionTone };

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
export function Section(props: SectionProps) {
  return <SectionBase {...props} />;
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
