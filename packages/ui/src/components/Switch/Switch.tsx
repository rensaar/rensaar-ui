import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "role" | "children"
> {
  /** The label, after the track. */
  children: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * Turns a setting on or off at once, with no Save button. In a form that has
 * one, use a `Checkbox`. A native checkbox with `role="switch"`.
 */
export function Switch({
  children,
  onCheckedChange,
  onChange,
  className,
  ...props
}: SwitchProps) {
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-3 font-sans text-md text-default has-disabled:cursor-not-allowed pointer-coarse:min-h-touch hit-area",
        className,
      )}
    >
      <span className="relative inline-flex h-switch-height w-switch-width shrink-0 has-disabled:opacity-disabled">
        <input
          {...props}
          type="checkbox"
          role="switch"
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.currentTarget.checked);
          }}
          className="peer m-0 size-full cursor-pointer appearance-none rounded-full bg-switch-track shadow-switch-track transition-colors duration-base checked:bg-brand disabled:cursor-not-allowed"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0.5 left-0.5 size-switch-thumb rounded-full bg-switch-thumb shadow-thumb transition-thumb peer-checked:translate-x-switch-travel peer-checked:bg-current peer-checked:text-on-brand motion-reduce:transition-none"
        />
      </span>
      {children}
    </label>
  );
}
