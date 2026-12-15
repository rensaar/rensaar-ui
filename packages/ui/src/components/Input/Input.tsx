"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { fieldClasses, type FieldSize, fieldSizes } from "./control-classes.ts";

export interface InputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "size"
> {
  /** `sm` only in toolbars and table filters, `lg` only on sign-in pages. */
  size?: FieldSize;
}

/**
 * A native text input. Inside a `Field` it takes the field's id,
 * description and invalid, disabled and required states; your own props win.
 */
export function Input({ className, size = "md", ...props }: InputProps) {
  const field = useField();
  return (
    <input
      {...props}
      {...fieldProps(field, props)}
      className={cn(fieldClasses, fieldSizes[size], className)}
    />
  );
}
