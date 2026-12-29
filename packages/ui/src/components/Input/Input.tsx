"use client";

import type { ComponentPropsWithRef } from "react";
import {
  AcceptedMark,
  type AcceptedProps,
  useAccepted,
} from "../../lib/accepted.tsx";
import { cn } from "../../lib/cn.ts";
import { useTypedEarly } from "../../lib/use-typed-early.ts";
import { fieldProps, useField } from "../Field/field-context.ts";
import { fieldClasses, type FieldSize, fieldSizes } from "./control-classes.ts";

export interface InputProps
  extends Omit<ComponentPropsWithRef<"input">, "size">, AcceptedProps {
  /** `sm` only in toolbars and table filters, `lg` only on sign-in pages. */
  size?: FieldSize;
}

/**
 * A native text input. Inside a `Field` it takes the field's id,
 * description and invalid, disabled and required states; your own props win.
 * What a person types before React runs the page stays, and `onChange` hears of it.
 * With `accepted`, `className` goes on the box around the input and its mark.
 */
export function Input({
  className,
  size = "md",
  accepted,
  acceptedLabel,
  ...props
}: InputProps) {
  const field = useField();
  const [shown, hide] = useAccepted(accepted);
  const state = fieldProps(field, props);
  const { id, typed } = useTypedEarly(state.id);
  // React puts the value it knows back after each event, and moves the caret.
  const text =
    typed === undefined || props.value === undefined
      ? undefined
      : { value: typed };
  const classes = cn(fieldClasses, fieldSizes[size]);
  if (accepted === undefined)
    return (
      <input
        {...props}
        {...text}
        {...state}
        id={id}
        className={cn(classes, className)}
      />
    );
  const invalid = state["aria-invalid"];
  const marked = shown && (!invalid || invalid === "false");
  return (
    <div className={cn("relative flex w-full min-w-0 items-center", className)}>
      <input
        {...props}
        {...text}
        {...state}
        id={id}
        onChange={(event) => {
          hide();
          props.onChange?.(event);
        }}
        className={cn(classes, marked && "pr-input-icon-inset")}
      />
      <AcceptedMark shown={marked} label={acceptedLabel} />
    </div>
  );
}
