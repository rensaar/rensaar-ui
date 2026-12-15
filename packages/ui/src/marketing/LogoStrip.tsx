import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../lib/cn.ts";
import { Section, type SectionProps } from "./Section.tsx";

export interface LogoStripProps extends SectionProps {
  /** The line over the logos: "Trusted by EPC teams across India". */
  label: ReactNode;
  /** `LogoStripItem`s: four to six. */
  children: ReactNode;
}

/**
 * A row of customers' logos, usually under the hero. Show a logo only with
 * the customer's permission.
 */
export function LogoStrip({
  label,
  className,
  children,
  ...props
}: LogoStripProps) {
  return (
    <Section
      className={cn("py-10 tablet:py-10 desktop:py-10", className)}
      {...props}
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <p className="text-sm text-muted">{label}</p>
        <ul className="flex flex-wrap justify-center gap-x-10 gap-y-6 text-muted">
          {children}
        </ul>
      </div>
    </Section>
  );
}

/**
 * One logo, as an inline SVG filled with `currentColor` and named with
 * `role="img"` and an `aria-label`, so every logo has the same quiet colour.
 */
export function LogoStripItem({
  className,
  ...props
}: ComponentPropsWithRef<"li">) {
  return (
    <li
      className={cn(
        "flex items-center opacity-logo-strip transition-opacity hover:opacity-100",
        className,
      )}
      {...props}
    />
  );
}
