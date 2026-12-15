import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export const labelClasses =
  "flex items-baseline gap-1 font-sans text-field-label text-strong";

export interface LabelProps extends ComponentPropsWithRef<"label"> {
  /** Mark the field as optional. Required fields carry no mark. */
  optional?: boolean;
}

/** A field's label. `Field` renders one for you; use this on its own only when you lay a control out yourself. */
export function Label({
  optional = false,
  className,
  children,
  ...props
}: LabelProps) {
  return (
    <label className={cn(labelClasses, className)} {...props}>
      {children}
      {optional ? (
        <span className="font-regular text-muted">Optional</span>
      ) : null}
    </label>
  );
}
