import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = 1 | 2 | 3 | 4;

/** The heading styles. 1 and 2 step down on smaller screens by themselves. */
const SIZES: Record<HeadingSize, string> = {
  1: "text-heading-1-mobile tablet:text-heading-1-tablet desktop:text-heading-1",
  2: "text-heading-2-mobile tablet:text-heading-2",
  3: "text-heading-3",
  4: "text-heading-4",
};

export interface HeadingProps extends ComponentPropsWithRef<"h1"> {
  /** The document level: renders `<h1>` … `<h6>`. */
  level: HeadingLevel;
  /**
   * The visual size, when it must differ from the level. Defaults to the
   * level; levels 5 and 6 look like 4.
   */
  size?: HeadingSize;
}

/**
 * A heading. Keep the outline in order with `level` and change the look with
 * `size`, never the reverse. It carries no margin: space it with the layout
 * around it.
 */
export function Heading({
  level,
  size = Math.min(level, 4) as HeadingSize,
  className,
  ...props
}: HeadingProps) {
  const Tag = `h${String(level)}` as "h1";
  return (
    <Tag
      className={cn("font-sans text-strong", SIZES[size], className)}
      {...props}
    />
  );
}
