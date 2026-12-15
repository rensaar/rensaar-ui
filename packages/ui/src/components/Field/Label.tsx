import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

export const labelClasses =
  "flex items-baseline gap-1 font-sans text-field-label text-strong";

export interface LabelProps extends ComponentPropsWithRef<"label"> {
  /** Mark the field as optional. Required fields carry no mark. */
  optional?: boolean;
  /** The word for it, in another language or from your catalogue. Default "Optional". */
  optionalLabel?: ReactNode;
}

/** A field's label. `Field` renders one for you; use this on its own only when you lay a control out yourself. */
export function Label({
  optional = false,
  optionalLabel = "Optional",
  className,
  children,
  ...props
}: LabelProps) {
  return (
    <label className={cn(labelClasses, className)} {...props}>
      {children}
      {optional ? (
        <span className="font-regular text-muted">{optionalLabel}</span>
      ) : null}
    </label>
  );
}
