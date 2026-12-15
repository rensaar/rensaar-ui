"use client";

import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { cn } from "../../lib/cn.ts";
import { joinIds } from "../Field/field-context.ts";
import { FieldError, FieldHelp } from "../Field/FieldMessage.tsx";
import { labelClasses } from "../Field/Label.tsx";
import { CheckboxGroupContext } from "./checkbox-group-context.ts";

export interface CheckboxGroupProps extends ComponentPropsWithRef<"fieldset"> {
  /** The group's label, above it. */
  label: ReactNode;
  help?: ReactNode;
  /** What to fix: "Choose at least one format." Clear it once they choose. */
  error?: ReactNode;
}

/**
 * Checkboxes that answer one question together, as a `fieldset`. The group
 * carries the error, not each box.
 */
export function CheckboxGroup({
  label,
  help,
  error,
  className,
  children,
  "aria-describedby": describedBy,
  ...props
}: CheckboxGroupProps) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <fieldset
      aria-describedby={joinIds(describedBy, helpId, errorId)}
      className={cn(
        "m-0 flex min-w-0 flex-col gap-2 border-0 p-0 font-sans",
        className,
      )}
      {...props}
    >
      <legend className={cn("mb-2 p-0", labelClasses)}>{label}</legend>
      <div className="flex flex-col items-start gap-2 pointer-coarse:gap-0">
        <CheckboxGroupContext value={Boolean(error)}>
          {children}
        </CheckboxGroupContext>
      </div>
      {help ? <FieldHelp id={helpId}>{help}</FieldHelp> : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </fieldset>
  );
}
