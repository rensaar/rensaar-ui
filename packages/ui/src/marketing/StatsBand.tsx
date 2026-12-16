import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../lib/cn.ts";
import type { BandPattern } from "./band-pattern.tsx";
import {
  SectionHead,
  type SectionHeadingProps,
  type SectionProps,
} from "./Section.tsx";
import { SectionBase } from "./section-base.tsx";

export interface StatsBandProps
  extends Omit<SectionProps, "title" | "tone">, SectionHeadingProps {
  /** Three or four `StatsBandItem`s. */
  children: ReactNode;
  /**
   * A faint pattern behind the figures, faded from the top centre. At most
   * one patterned band a page.
   */
  pattern?: BandPattern;
}

/**
 * Three or four headline figures on the page's one dark band. Use only real
 * figures that you can source.
 */
export function StatsBand({
  eyebrow,
  title,
  lead,
  children,
  pattern = "none",
  ...props
}: StatsBandProps) {
  return (
    <SectionBase tone="inverse" pattern={pattern} {...props}>
      <SectionHead
        inverse
        align="center"
        eyebrow={eyebrow}
        title={title}
        lead={lead}
      />
      <dl className="grid grid-cols-2 gap-y-8 text-center tablet:auto-cols-fr tablet:grid-flow-col tablet:grid-cols-none">
        {children}
      </dl>
    </SectionBase>
  );
}

export interface StatsBandItemProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The figure, with its unit: "60 s". */
  value: ReactNode;
  /** What it counts, in a few words. */
  label: ReactNode;
}

/** One figure and what it counts. */
export function StatsBandItem({
  value,
  label,
  className,
  ...props
}: StatsBandItemProps) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col-reverse justify-end border-inverse-band-divider tablet:px-2 desktop:px-4 last:odd:col-span-2 tablet:not-first:-ml-px tablet:not-first:border-l tablet:last:odd:col-span-1",
        className,
      )}
      {...props}
    >
      <dt>{label}</dt>
      <dd className="text-display-md text-inverse tabular-nums">{value}</dd>
    </div>
  );
}
