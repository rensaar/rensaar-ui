"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { joinIds, useField } from "../Field/field-context.ts";
import { controlClasses } from "../Input/control-classes.ts";

export type SelectProps = ComponentPropsWithRef<"select">;

/**
 * `.select-wrap` + `.select`: a native select styled as an input, its
 * chevron drawn in `muted` at the end. Put `<option>`s inside. Inside a
 * `Field` it takes the field's id, description and states, like `Input`.
 */
export function Select({
  className,
  id,
  "aria-describedby": describedBy,
  ...props
}: SelectProps) {
  const field = useField();
  return (
    <span
      className={cn(
        "relative block",
        "after:pointer-events-none after:absolute after:top-1/2 after:right-select-chevron-inset",
        "after:size-select-chevron-size after:-translate-y-7/10 after:rotate-45 after:border-tick after:border-muted",
        "has-disabled:after:opacity-45",
      )}
    >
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
          controlClasses,
          "cursor-pointer appearance-none pr-select-padding-end",
          className,
        )}
      />
    </span>
  );
}
