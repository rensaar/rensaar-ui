"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import { cn } from "../../lib/cn.ts";
import {
  checkPath,
  choiceControlClasses,
  choiceDescriptionClasses,
  choiceGlyphClasses,
  choiceInputClasses,
  choiceLabelClasses,
} from "./choice-classes.ts";

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "children"
> {
  /** The label, after the box. */
  children: ReactNode;
  /** A second line under the label. */
  description?: ReactNode;
  /** Show a dash for "some of these": the native mixed state. */
  indeterminate?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

/**
 * An on/off choice that takes effect when the form is saved. For one that
 * takes effect at once, use a `Switch`.
 */
export function Checkbox({
  children,
  description,
  indeterminate = false,
  onCheckedChange,
  onChange,
  className,
  ref,
  ...props
}: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={cn(choiceLabelClasses, className)}>
      <span className={choiceControlClasses}>
        <input
          {...props}
          ref={(el) => {
            input.current = el;
            if (typeof ref === "function") return ref(el);
            if (ref) ref.current = el;
          }}
          type="checkbox"
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.currentTarget.checked);
          }}
          className={cn(choiceInputClasses, "rounded-xs")}
        />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={cn(
            choiceGlyphClasses,
            "peer-checked:choice-glyph-on peer-indeterminate:hidden",
          )}
        >
          <path strokeWidth="3.5" d={checkPath} />
        </svg>
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className={cn(
            choiceGlyphClasses,
            "peer-indeterminate:choice-glyph-on",
          )}
        >
          <path d="M4 10h16v4H4z" />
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
