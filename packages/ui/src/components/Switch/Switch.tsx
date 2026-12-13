import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import {
  choiceControlClasses,
  choiceFocusClasses,
  choiceInputClasses,
  choiceLabelClasses,
} from "../Checkbox/Checkbox.tsx";

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "role" | "children"
> {
  /** The label, after the track. */
  children: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * `.switch`: an on/off setting that applies at once, on a hidden native
 * checkbox with `role="switch"`. Square track, square thumb; on fills the
 * track with `accent` and moves the thumb, in `bg`, to the right, over
 * `duration-state`; under reduced motion it changes without moving.
 */
export function Switch({
  children,
  onCheckedChange,
  onChange,
  className,
  ...props
}: SwitchProps) {
  return (
    <label className={cn(choiceLabelClasses, className)}>
      <span className={choiceControlClasses}>
        <input
          {...props}
          type="checkbox"
          role="switch"
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.currentTarget.checked);
          }}
          className={choiceInputClasses}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative h-switch-height w-switch-width shrink-0 border-choice border-control group-hover:border-accent",
            "after:absolute after:top-switch-thumb-inset after:left-switch-thumb-inset after:size-switch-thumb-size after:bg-control",
            "peer-checked:border-accent peer-checked:bg-accent",
            "peer-checked:after:translate-x-switch-travel peer-checked:after:bg-bg",
            "transition-state after:transition-state motion-reduce:transition-none motion-reduce:after:transition-none",
            choiceFocusClasses,
          )}
        />
      </span>
      {children}
    </label>
  );
}
