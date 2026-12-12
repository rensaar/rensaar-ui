import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * The design system's heading styles. Levels 1-4 step down on tablet and
 * mobile on their own (heading-*-tablet, heading-*-mobile); 5 and 6 don't.
 */
const SIZES: Record<HeadingLevel, string> = {
  1: "text-heading-1-mobile tablet:text-heading-1-tablet desktop:text-heading-1",
  2: "text-heading-2-mobile tablet:text-heading-2-tablet desktop:text-heading-2",
  3: "text-heading-3-mobile tablet:text-heading-3-tablet desktop:text-heading-3",
  4: "text-heading-4-mobile tablet:text-heading-4-tablet desktop:text-heading-4",
  5: "text-heading-5",
  6: "text-heading-6 uppercase",
};

export interface HeadingProps extends ComponentPropsWithRef<"h1"> {
  /** The document level: renders `<h1>` … `<h6>`. */
  level: HeadingLevel;
  /** The visual size, when it must differ from the level. Defaults to `level`. */
  size?: HeadingLevel;
}

/**
 * A heading in Barlow Condensed 600 with 1.12 leading. Keep the outline in
 * order with `level` and change the look with `size`, never the reverse.
 * It carries no margin: space it with the layout around it.
 */
export function Heading({
  level,
  size = level,
  className,
  ...props
}: HeadingProps) {
  const Tag = `h${String(level)}` as "h1";
  return (
    <Tag
      className={cn(
        "font-heading font-semibold text-ink",
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
