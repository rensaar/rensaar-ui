import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/** `.field > label`: `field-label` (12px), ink at 70%, just above its control. */
export const labelClasses =
  "mb-field-gap block font-body text-field-label text-ink/70";

export type LabelProps = ComponentPropsWithRef<"label">;

/** A field's label. `Field` renders one for you; use this on its own only when you lay a control out yourself. */
export function Label({ className, ...props }: LabelProps) {
  return <label className={cn(labelClasses, className)} {...props} />;
}
