"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { labelClasses } from "../Field/Label.tsx";
import {
  ChoiceContext,
  radioProps,
  useChoice,
} from "../RadioGroup/choice-context.ts";
import {
  type ChoiceGroupProps,
  useChoiceGroup,
} from "../RadioGroup/RadioGroup.tsx";

export type SegmentedControlProps = ChoiceGroupProps;

/**
 * `.seg`: a row of options on native radios, one always chosen, edged in
 * `control`. Use it to switch a view or a mode; put `Segment`s inside.
 */
export function SegmentedControl({
  label,
  name,
  value,
  defaultValue,
  onValueChange,
  help,
  error,
  disabled,
  required,
  className,
  children,
  ...props
}: SegmentedControlProps) {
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
        className="inline-flex max-w-full overflow-x-auto border border-control"
      >
        <ChoiceContext value={ctx}>{children}</ChoiceContext>
      </div>
      {messages}
    </div>
  );
}

export interface SegmentProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "value" | "name"
> {
  value: string;
  /** The option's text, optionally after a 13px (`meta`) Icon. */
  children: ReactNode;
}

/** `.seg-opt`: the checked option fills with `accent`, its text turns `bg`. */
export function Segment({
  value,
  children,
  className,
  disabled,
  ...props
}: SegmentProps) {
  const ctx = useChoice("Segment");
  return (
    <label
      className={cn(
        "inline-flex cursor-pointer items-center gap-segment-gap px-segment-padding-inline py-segment-padding-block font-body text-body-sm whitespace-nowrap text-ink",
        "not-first:border-l not-first:border-control",
        "has-checked:bg-accent has-checked:text-bg not-has-checked:hover:bg-ink/7",
        "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-accent has-focus-visible:outline-solid",
        "has-disabled:cursor-not-allowed has-disabled:opacity-45 pointer-coarse:min-h-touch",
        className,
      )}
    >
      <input
        {...props}
        {...radioProps(ctx, value, disabled)}
        className="sr-only"
      />
      {children}
    </label>
  );
}
