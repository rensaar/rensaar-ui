"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { joinIds, useField } from "../Field/field-context.ts";
import { fieldClasses } from "./control-classes.ts";

export type TextareaProps = ComponentPropsWithRef<"textarea">;

/** A native multi-line input, resizable vertically. */
export function Textarea({
  className,
  id,
  "aria-describedby": describedBy,
  ...props
}: TextareaProps) {
  const field = useField();
  return (
    <textarea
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
        "min-h-textarea-min-height resize-y py-2 text-input-text pointer-coarse:text-input-text-touch",
        className,
      )}
    />
  );
}
