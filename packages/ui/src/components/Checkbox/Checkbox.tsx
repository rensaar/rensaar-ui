"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import { cn } from "../../lib/cn.ts";

/**
 * The label row a checkbox or switch sits in (`.check`, `.switch`): the
 * control then its text, `choice-gap` apart, 44px tall on touch screens.
 */
export const choiceLabelClasses = cn(
  "group inline-flex cursor-pointer items-center gap-choice-gap font-body text-input-text text-ink",
  "has-disabled:cursor-not-allowed has-disabled:opacity-45 pointer-coarse:min-h-touch",
);

/** The focus ring the hidden input hands to the drawn control. */
export const choiceFocusClasses =
  "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-focus-visible:outline-solid";

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "children"
> {
  /** The label, after the box. */
  children: ReactNode;
  /** Show a dash for "some of these": the native mixed state. */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * `.check`: a label holding a hidden native checkbox and the square box.
 * Checked fills the box with `accent` and ticks it in `bg`; indeterminate
 * shows a dash. `aria-invalid` turns the edge `error`.
 */
export function Checkbox({
  children,
  indeterminate = false,
  onCheckedChange,
  onChange,
  className,
  ref,
  ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={cn(choiceLabelClasses, className)}>
      <input
        {...props}
        ref={(el) => {
          input.current = el;
          if (typeof ref === "function") return ref(el);
          if (ref) ref.current = el;
        }}
        type="checkbox"
        onChange={(event) => {
          onChange?.(event);
          onCheckedChange?.(event.currentTarget.checked);
        }}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none relative size-choice-size shrink-0 border-choice border-control group-hover:border-accent",
          "peer-checked:border-accent peer-checked:bg-accent peer-indeterminate:border-accent peer-indeterminate:bg-accent",
          "peer-aria-invalid:border-error peer-aria-invalid:group-hover:border-error",
          // The tick: right and bottom strokes in bg, turned 45°.
          "peer-checked:after:absolute peer-checked:after:top-check-tick-y peer-checked:after:left-check-tick-x",
          "peer-checked:after:h-check-tick-height peer-checked:after:w-check-tick-width",
          "peer-checked:after:rotate-45 peer-checked:after:border-tick peer-checked:after:border-bg",
          // The dash, which wins over the tick.
          "peer-indeterminate:after:absolute peer-indeterminate:after:inset-x-check-dash-inset peer-indeterminate:after:top-check-dash-y",
          "peer-indeterminate:after:h-choice-stroke peer-indeterminate:after:w-auto peer-indeterminate:after:rotate-0",
          "peer-indeterminate:after:border-0 peer-indeterminate:after:bg-bg",
          choiceFocusClasses,
        )}
      />
      {children}
    </label>
  );
}
