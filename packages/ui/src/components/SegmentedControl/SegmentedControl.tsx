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

import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";
import { segmentClasses, trackClasses } from "./segment-classes.ts";

export interface SegmentedControlProps extends ChoiceGroupProps {
  /**
   * Keep the group's label for screen readers but hide it on screen, for a
   * control whose purpose is plain from where it sits (a footer's theme
   * switch).
   */
  hideLabel?: boolean;
}

/**
 * Switches between two to five views of the same content, on native radios,
 * one always chosen. Put `Segment`s inside, with labels of one or two words.
 * To filter a list, use a `PillGroup`.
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
  hideLabel = false,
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
    <div
      className={cn(
        "flex flex-col items-start gap-field-gap font-sans",
        className,
      )}
      {...props}
    >
      <span id={labelId} className={hideLabel ? "sr-only" : labelClasses}>
        {label}
      </span>
      <div
        {...groupProps}
        className={cn(
          trackClasses,
          ctx.invalid && "inset-ring inset-ring-danger",
        )}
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
  /** A short label, optionally after an Icon. With `iconOnly`: an Icon and its word in an `sr-only` span. */
  children: ReactNode;
  /** An option that is an icon alone. */
  iconOnly?: boolean;
  /** A hint on hover and focus. With `iconOnly`, its word. */
  tooltip?: string;
}

/** One view. The chosen one lifts off the track. */
export function Segment({
  value,
  children,
  className,
  disabled,
  iconOnly = false,
  tooltip,
  ...props
}: SegmentProps) {
  const ctx = useChoice("Segment");
  const segment = (
    <label
      className={cn(
        segmentClasses(iconOnly),
        "has-checked:bg-surface-thumb has-checked:text-strong has-checked:shadow-thumb",
        "has-focus-visible:focus-outline",
        "has-disabled:cursor-not-allowed has-disabled:text-disabled",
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
  return tooltip ? (
    <TooltipProvider>
      <Tooltip content={tooltip}>{segment}</Tooltip>
    </TooltipProvider>
  ) : (
    segment
  );
}

export interface PillGroupProps extends ComponentPropsWithRef<"div"> {
  /** Names the filters: "Status". */
  "aria-label": string;
}

/** Quick filters above a list or table, as `Pill`s. */
export function PillGroup({ className, ...props }: PillGroupProps) {
  return (
    <div
      role="group"
      className={cn("flex flex-wrap gap-1 pointer-coarse:gap-3", className)}
      {...props}
    />
  );
}

export interface PillProps extends ComponentPropsWithRef<"button"> {
  /** The filter is on. */
  pressed: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

/** One quick filter: a toggle button. */
export function Pill({
  pressed,
  onPressedChange,
  onClick,
  className,
  ...props
}: PillProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) onPressedChange?.(!pressed);
      }}
      className={cn(
        "inline-flex h-pill-height shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 font-sans text-sm font-medium whitespace-nowrap transition-control touch-area [&_svg]:size-icon-sm",
        pressed
          ? "bg-brand-subtle text-brand-text inset-ring inset-ring-brand-border"
          : "bg-surface-raised text-default shadow-button-secondary hover:shadow-button-secondary-hover",
        "disabled:bg-muted disabled:text-disabled disabled:shadow-none",
        className,
      )}
      {...props}
    />
  );
}
