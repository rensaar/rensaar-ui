"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";
import { cn } from "../../lib/cn.ts";
import { FieldContext, joinIds } from "./field-context.ts";
import { FieldError, FieldHelp } from "./FieldMessage.tsx";
import { Label } from "./Label.tsx";

export interface FieldProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The label above the control. */
  label: ReactNode;
  /** One Input or Textarea, or an InputGroup around an Input. It gets the field's id, description and state. */
  children: ReactNode;
  /** A hint below the control. */
  help?: ReactNode;
  /** What to fix. Marks the control invalid and replaces nothing else. */
  error?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  /** Mark the label "Optional". Required fields carry no mark. */
  optional?: boolean;
  /** The word for it, in another language or from your catalogue. Default "Optional". */
  optionalLabel?: ReactNode;
  /** The control's id (set it here, not on the control, so the label follows). Generated if left out. */
  id?: string;
}

/**
 * A label above one text control, with optional help and error
 * below it. It wires `htmlFor`, `aria-describedby` and `aria-invalid` for you.
 */
export function Field({
  label,
  children,
  help,
  error,
  disabled,
  required,
  optional,
  optionalLabel,
  id,
  className,
  ...props
}: FieldProps) {
  const generated = useId();
  const controlId = id ?? generated;
  const helpId = help ? `${controlId}-help` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  const invalid = Boolean(error);
  const [count, setCount] = useState<string>();
  const value = useMemo(
    () => ({
      id: controlId,
      labelId: `${controlId}-label`,
      label,
      describedBy: joinIds(helpId, errorId),
      invalid,
      disabled,
      required,
      setCount,
    }),
    [controlId, label, helpId, errorId, invalid, disabled, required],
  );
  return (
    <div
      className={cn("flex min-w-0 flex-col gap-field-gap", className)}
      {...props}
    >
      <Label
        id={`${controlId}-label`}
        htmlFor={controlId}
        optional={optional}
        optionalLabel={optionalLabel}
      >
        {label}
        {count ? (
          // The control describes itself with it, so the name stays the label.
          <span
            aria-hidden="true"
            className="font-regular text-muted tabular-nums"
          >
            {count}
          </span>
        ) : null}
      </Label>
      <FieldContext value={value}>{children}</FieldContext>
      {help ? <FieldHelp id={helpId}>{help}</FieldHelp> : null}
      {error ? <FieldError id={errorId}>{error}</FieldError> : null}
    </div>
  );
}
