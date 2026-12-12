import type { LucideIcon, LucideProps } from "lucide-react";
import { iconSize } from "@rensaar/tokens";

/** The design system's icon sizes, or `"inherit"` to follow the text (1em). */
export type IconSize = keyof typeof iconSize | "inherit";

export interface IconProps extends Omit<
  LucideProps,
  "size" | "strokeWidth" | "absoluteStrokeWidth"
> {
  /** A Lucide icon, e.g. `import { Download } from "lucide-react"`. */
  icon: LucideIcon;
  /**
   * `meta` 13px (meta rows, segmented controls), `button` 14px, `iconButton`
   * 16px, `standalone` 20px, or `inherit` (the default) to match the text.
   */
  size?: IconSize;
  /**
   * Text for an icon that carries meaning on its own. Leave it out for an
   * icon next to words: it is then hidden from assistive technology.
   */
  label?: string;
}

/**
 * A Lucide icon at the design system's stroke of 1.5, in `currentColor`.
 * Give a secondary icon `text-muted`, never a lighter grey.
 */
export function Icon({
  icon: Glyph,
  size = "inherit",
  label,
  ...props
}: IconProps) {
  const a11y = label
    ? { role: "img", "aria-label": label }
    : { "aria-hidden": true as const };
  return (
    <Glyph
      size={size === "inherit" ? "1em" : iconSize[size]}
      strokeWidth={1.5}
      focusable="false"
      {...a11y}
      {...props}
    />
  );
}
