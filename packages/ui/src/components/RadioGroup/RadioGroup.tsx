"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useId,
  useMemo,
} from "react";
import { cn } from "../../lib/cn.ts";
import {
  choiceControlClasses,
  choiceInputClasses,
} from "../Checkbox/Checkbox.tsx";
import { joinIds } from "../Field/field-context.ts";
import { FieldError, FieldHelp } from "../Field/FieldMessage.tsx";
import { labelClasses } from "../Field/Label.tsx";
import { ChoiceContext, radioProps, useChoice } from "./choice-context.ts";

export interface ChoiceGroupProps extends Omit<
  ComponentPropsWithRef<"div">,
  "onChange" | "defaultValue"
> {
  /** The group's label, above it. */
  label: ReactNode;
  /** The form field name. Generated if left out. */
  name?: string;
  /** The chosen value, to control the group. */
  value?: string;
  /** The value chosen at first, for an uncontrolled group. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  help?: ReactNode;
  /** What to fix. Marks the group invalid. */
  error?: ReactNode;
  disabled?: boolean;
  required?: boolean;
}

/** Wires a labelled native radio set; RadioGroup and SegmentedControl share it. */
export function useChoiceGroup({
  name,
  value,
  defaultValue,
  onValueChange,
  disabled,
  required,
  help,
  error,
}: Pick<
  ChoiceGroupProps,
  | "name"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "disabled"
  | "required"
  | "help"
  | "error"
>) {
  const id = useId();
  const labelId = `${id}-label`;
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const ctx = useMemo(
    () => ({
      name: name ?? id,
      value,
      defaultValue,
      onValueChange,
      disabled,
      required,
    }),
    [name, id, value, defaultValue, onValueChange, disabled, required],
  );
  return {
    ctx,
    labelId,
    groupProps: {
      role: "radiogroup",
      "aria-labelledby": labelId,
      "aria-describedby": joinIds(helpId, errorId),
      "aria-invalid": error ? true : undefined,
      "aria-required": required,
    } as const,
    messages: (
      <>
        {help ? <FieldHelp id={helpId}>{help}</FieldHelp> : null}
        {error ? <FieldError id={errorId}>{error}</FieldError> : null}
      </>
    ),
  };
}

export interface RadioGroupProps extends ChoiceGroupProps {
  /** Stack the options (default) or set them in a row. */
  orientation?: "vertical" | "horizontal";
}

/**
 * A labelled set of native radios (`role="radiogroup"`): arrow keys, focus
 * and checked state work without script. Put `Radio`s inside.
 */
export function RadioGroup({
  label,
  name,
  value,
  defaultValue,
  onValueChange,
  help,
  error,
  disabled,
  required,
  orientation = "vertical",
  className,
  children,
  ...props
}: RadioGroupProps) {
  const { ctx, labelId, groupProps, messages } = useChoiceGroup({
    name,
    value,
    defaultValue,
    onValueChange,
    disabled,
    required,
    help,
    error,
  });
  return (
    <div className={cn("block", className)} {...props}>
      <span id={labelId} className={labelClasses}>
        {label}
      </span>
      <div
        {...groupProps}
        className={cn(
          "flex",
          orientation === "vertical"
            ? "flex-col gap-1"
            : "flex-row flex-wrap gap-x-4 gap-y-1",
        )}
      >
        <ChoiceContext value={ctx}>{children}</ChoiceContext>
      </div>
      {messages}
    </div>
  );
}

export interface RadioProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "value" | "name"
> {
  value: string;
  children: ReactNode;
}

/**
 * `.radio`: a label holding a hidden native radio and the dot. Checked fills
 * the dot with `accent` inside a `bg` ring.
 */
export function Radio({
  value,
  children,
  className,
  disabled,
  ...props
}: RadioProps) {
  const ctx = useChoice("Radio");
  return (
    <label
      className={cn(
        "group inline-flex cursor-pointer items-center gap-choice-gap font-body text-input-text text-ink",
        "has-disabled:cursor-not-allowed has-disabled:opacity-45 pointer-coarse:min-h-touch",
        className,
      )}
    >
      <span className={choiceControlClasses}>
        <input
          {...props}
          {...radioProps(ctx, value, disabled)}
          className={choiceInputClasses}
        />
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none size-choice-size shrink-0 rounded-full border-choice border-control group-hover:border-accent",
            "peer-checked:border-accent peer-checked:bg-accent peer-checked:shadow-radio-dot",
            "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-focus-visible:outline-solid",
          )}
        />
      </span>
      {children}
    </label>
  );
}
