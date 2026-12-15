import type { LucideIcon, LucideProps } from "lucide-react";
import { component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";

const SIZES = {
  "2xs": "size-icon-2xs",
  xs: "size-icon-xs",
  sm: "size-icon-sm",
  md: "size-icon-md",
  lg: "size-icon-lg",
  xl: "size-icon-xl",
  "2xl": "size-icon-2xl",
  "3xl": "size-icon-3xl",
} as const;

/** The design system's icon sizes: 16px is `md`. */
export type IconSize = keyof typeof SIZES;

export interface IconProps extends Omit<
  LucideProps,
  "size" | "strokeWidth" | "absoluteStrokeWidth"
> {
  /** A Lucide icon, e.g. `import { Download } from "lucide-react"`. */
  icon: LucideIcon;
  /** `sm` 14px, `md` 16px (the default), `lg` 20px, `xl` 24px. A Button sizes its own icons. */
  size?: IconSize;
  /**
   * Text for an icon that carries meaning on its own. Leave it out for an
   * icon next to words: it is then hidden from assistive technology.
   */
  label?: string;
}

/** A Lucide icon at the design system's stroke, in the text colour around it. */
export function Icon({
  icon: Glyph,
  size = "md",
  label,
  className,
  ...props
}: IconProps) {
  const a11y = label
    ? { role: "img", "aria-label": label }
    : { "aria-hidden": true as const };
  return (
    <Glyph
      strokeWidth={component["icon-stroke"]}
      focusable="false"
      className={cn("shrink-0", SIZES[size], className)}
      {...a11y}
      {...props}
    />
  );
}
