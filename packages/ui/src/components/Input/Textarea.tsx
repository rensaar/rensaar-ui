"use client";

import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";
import { useTypedEarly } from "../../lib/use-typed-early.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { fieldClasses } from "./control-classes.ts";

export type TextareaProps = ComponentPropsWithRef<"textarea">;

/**
 * A native multi-line input, resizable vertically. What a person types into it
 * before React runs the page stays, and `onChange` hears of it.
 */
export function Textarea({ className, ...props }: TextareaProps) {
  const field = useField();
  const state = fieldProps(field, props);
  const { id, typed } = useTypedEarly(state.id);
  const { value } = props;
  const text =
    typed === undefined
      ? undefined
      : value === undefined
        ? { defaultValue: typed, children: undefined }
        : { value: typed };
  return (
    <textarea
      {...props}
      {...text}
      {...state}
      id={id}
      className={cn(
        fieldClasses,
        "min-h-textarea-min-height resize-y py-2 text-input-text pointer-coarse:text-input-text-touch",
        className,
      )}
    />
  );
}
