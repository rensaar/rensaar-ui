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
  choiceDescriptionClasses,
  choiceGlyphClasses,
  choiceInputClasses,
  choiceInvalidClasses,
  choiceLabelClasses,
} from "../Checkbox/choice-classes.ts";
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
  const invalid = Boolean(error);
  const ctx = useMemo(
    () => ({
      name: name ?? id,
      value,
      defaultValue,
      onValueChange,
      disabled,
      required,
      invalid,
    }),
    [name, id, value, defaultValue, onValueChange, disabled, required, invalid],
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
    <div className={cn("flex flex-col gap-2 font-sans", className)} {...props}>
      <span id={labelId} className={labelClasses}>
        {label}
      </span>
      <div
        {...groupProps}
        className={cn(
          "flex",
          orientation === "vertical"
            ? "flex-col items-start gap-2 pointer-coarse:gap-0"
            : "flex-row flex-wrap gap-x-5 gap-y-2 pointer-coarse:gap-y-0",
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
  /** A second line under the option's name. */
  description?: ReactNode;
}

/** One option of a `RadioGroup`. */
export function Radio({
  value,
  children,
  description,
  className,
  disabled,
  ...props
}: RadioProps) {
  const ctx = useChoice("Radio");
  return (
    <label className={cn(choiceLabelClasses, className)}>
      <span className={choiceControlClasses}>
        <input
          {...props}
          {...radioProps(ctx, value, disabled)}
          className={cn(
            choiceInputClasses,
            ctx.invalid && choiceInvalidClasses,
            "rounded-full",
          )}
        />
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn(choiceGlyphClasses, "peer-checked:choice-glyph-on")}
        >
          <circle cx="12" cy="12" r="6" />
        </svg>
      </span>
      {description ? (
        <span>
          {children}
          <span className={choiceDescriptionClasses}>{description}</span>
        </span>
      ) : (
        children
      )}
    </label>
  );
}
