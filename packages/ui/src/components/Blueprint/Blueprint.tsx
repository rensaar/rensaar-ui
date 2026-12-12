import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

const CORNERS = [
  "-top-mark-offset -left-mark-offset",
  "-top-mark-offset -right-mark-offset",
  "-bottom-mark-offset -left-mark-offset",
  "-bottom-mark-offset -right-mark-offset",
] as const;

/**
 * The four "+" registration marks of a blueprint frame, drawn from the
 * design system's blueprint-mark tokens. Place them as the last children of
 * a `relative` element; they overhang its corners by `mark-offset`.
 */
export function BlueprintCorners() {
  return (
    <>
      {CORNERS.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          data-blueprint-corner=""
          className={cn("pointer-events-none absolute size-mark", position)}
        >
          <span className="absolute top-0 left-1/2 h-full w-mark-stroke -translate-x-1/2 bg-blueprint-mark" />
          <span className="absolute top-1/2 left-0 h-mark-stroke w-full -translate-y-1/2 bg-blueprint-mark" />
        </span>
      ))}
    </>
  );
}

export interface BlueprintProps extends ComponentPropsWithRef<"div"> {
  /** Frame your own element instead of a `div` (it must accept children). */
  asChild?: boolean;
}

/**
 * The wireframe frame cards, figures, dialogs and framed buttons wear: square
 * corners, a 1px `divider` hairline and a "+" mark at each corner
 * (`.blueprint` in the design system). Leave `mark-offset` of room around it.
 */
export function Blueprint({
  asChild = false,
  className,
  children,
  ...props
}: BlueprintProps) {
  const classes = cn("relative border border-divider", className);
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        <Slot.Slottable>{children}</Slot.Slottable>
        <BlueprintCorners />
      </Slot.Root>
    );
  }
  return (
    <div className={classes} {...props}>
      {children}
      <BlueprintCorners />
    </div>
  );
}
