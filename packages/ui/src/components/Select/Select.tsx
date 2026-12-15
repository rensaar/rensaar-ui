"use client";

import type { ComponentPropsWithRef } from "react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { Icon } from "../Icon/Icon.tsx";
import {
  fieldClasses,
  type FieldSize,
  fieldSizes,
} from "../Input/control-classes.ts";

export interface SelectProps extends Omit<
  ComponentPropsWithRef<"select">,
  "size"
> {
  /** `sm` only in toolbars and table filters. */
  size?: FieldSize;
}

/**
 * A native select, for a list of fewer than about eight known options. For a
 * long list use a `Combobox`; for two to four options worth seeing at once, a
 * `SegmentedControl` or `RadioGroup`. Inside a `Field` it takes the field's
 * id, description and states, like `Input`. `className` sizes the whole
 * control, arrows included.
 */
export function Select({ className, size = "md", ...props }: SelectProps) {
  const field = useField();
  return (
    <span className={cn("relative block", className)}>
      <select
        {...props}
        {...fieldProps(field, props)}
        className={cn(
          fieldClasses,
          fieldSizes[size],
          "peer cursor-pointer appearance-none truncate pr-8",
        )}
      />
      <Icon
        icon={ChevronsUpDown}
        className="pointer-events-none absolute inset-y-0 right-2.5 my-auto text-muted peer-disabled:text-disabled"
      />
    </span>
  );
}
