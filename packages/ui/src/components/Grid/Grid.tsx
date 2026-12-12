import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export interface GridProps extends ComponentPropsWithRef<"div"> {
  asChild?: boolean;
}

/**
 * The modular grid (`.grid`): 4 columns on mobile, 8 on tablet, 12 on
 * desktop, with the viewport's gutter. Put `GridCell`s in it.
 */
export function Grid({ asChild = false, className, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      className={cn(
        "grid grid-cols-4 gap-gutter-mobile tablet:grid-cols-8 tablet:gap-gutter-tablet desktop:grid-cols-12 desktop:gap-gutter-desktop",
        className,
      )}
      {...props}
    />
  );
}

/** Desktop column spans the design system defines (`.span-3` … `.span-12`). */
export type GridSpan = 3 | 4 | 6 | 8 | 12;

/**
 * How a cell spans, from bundle.css: full width on mobile; half (4 of 8) on
 * tablet unless it is 6 or wider, which goes full; its own span on desktop.
 */
const SPANS: Record<GridSpan, string> = {
  3: "col-span-full tablet:col-span-4 desktop:col-span-3",
  4: "col-span-full tablet:col-span-4 desktop:col-span-4",
  6: "col-span-full desktop:col-span-6",
  8: "col-span-full desktop:col-span-8",
  12: "col-span-full",
};

export interface GridCellProps extends ComponentPropsWithRef<"div"> {
  /** Columns on desktop. Default 4: a third of the row. */
  span?: GridSpan;
  asChild?: boolean;
}

export function GridCell({
  span = 4,
  asChild = false,
  className,
  ...props
}: GridCellProps) {
  const Comp = asChild ? Slot.Root : "div";
  return <Comp className={cn(SPANS[span], className)} {...props} />;
}
