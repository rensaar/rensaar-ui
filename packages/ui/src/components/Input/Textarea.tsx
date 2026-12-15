"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { fieldClasses } from "./control-classes.ts";

export type TextareaProps = ComponentPropsWithRef<"textarea">;

/** A native multi-line input, resizable vertically. */
export function Textarea({ className, ...props }: TextareaProps) {
  const field = useField();
  return (
    <textarea
      {...props}
      {...fieldProps(field, props)}
      className={cn(
        fieldClasses,
        "min-h-textarea-min-height resize-y py-2 text-input-text pointer-coarse:text-input-text-touch",
        className,
      )}
    />
  );
}
