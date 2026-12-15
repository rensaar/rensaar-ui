"use client";

import type { ComponentPropsWithRef } from "react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { joinIds, useField } from "../Field/field-context.ts";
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
 * id, description and states, like `Input`.
 */
export function Select({
  className,
  id,
  size = "md",
  "aria-describedby": describedBy,
  ...props
}: SelectProps) {
  const field = useField();
  return (
    <span className="relative block">
      <select
        id={id ?? field?.id}
        aria-describedby={joinIds(describedBy, field?.describedBy)}
        aria-invalid={
          props["aria-invalid"] ?? (field?.invalid ? true : undefined)
        }
        disabled={props.disabled ?? field?.disabled}
        required={props.required ?? field?.required}
        {...props}
        className={cn(
          fieldClasses,
          fieldSizes[size],
          "peer cursor-pointer appearance-none truncate pr-8",
          className,
        )}
      />
      <Icon
        icon={ChevronsUpDown}
        className="pointer-events-none absolute inset-y-0 right-2.5 my-auto text-muted peer-disabled:text-disabled"
      />
    </span>
  );
}
