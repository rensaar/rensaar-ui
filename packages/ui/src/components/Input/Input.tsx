"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { joinIds, useField } from "../Field/field-context.ts";
import { fieldClasses, type FieldSize, fieldSizes } from "./control-classes.ts";

export interface InputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "size"
> {
  /** `sm` only in toolbars and table filters. */
  size?: FieldSize;
}

/**
 * A native text input. Inside a `Field` it takes the field's id,
 * description and invalid, disabled and required states; your own props win.
 */
export function Input({
  className,
  id,
  size = "md",
  "aria-describedby": describedBy,
  ...props
}: InputProps) {
  const field = useField();
  return (
    <input
      id={id ?? field?.id}
      aria-describedby={joinIds(describedBy, field?.describedBy)}
      aria-invalid={
        props["aria-invalid"] ?? (field?.invalid ? true : undefined)
      }
      disabled={props.disabled ?? field?.disabled}
      required={props.required ?? field?.required}
      {...props}
      className={cn(fieldClasses, fieldSizes[size], className)}
    />
  );
}
