"use client";

import {
  type AriaAttributes,
  createContext,
  type ReactNode,
  useContext,
} from "react";

/** What a Field tells the control inside it. */
export interface FieldContextValue {
  id: string;
  /** The label's id, for controls whose popup is named by it (Combobox). */
  labelId: string;
  /** The label itself, for controls that open a sheet titled with it. */
  label?: ReactNode;
  /** Ids of the help and error messages, space separated. */
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean | undefined;
  required: boolean | undefined;
  /** Shows a count after the label, such as "3 of 3". */
  setCount?: (count: string | undefined) => void;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/** The surrounding Field, if any. */
export function useField(): FieldContextValue | null {
  return useContext(FieldContext);
}

interface ControlProps {
  id?: string | undefined;
  disabled?: boolean | undefined;
  required?: boolean | undefined;
  "aria-describedby"?: string | undefined;
  "aria-invalid"?: AriaAttributes["aria-invalid"];
}

/**
 * The surrounding Field's id, description and states for a control, with the
 * control's own props winning. Spread it after the control's props: a prop
 * passed as `undefined` then still takes the Field's.
 */
export function fieldProps(
  field: FieldContextValue | null,
  own: ControlProps,
): ControlProps {
  return {
    id: own.id ?? field?.id,
    disabled: own.disabled ?? field?.disabled,
    required: own.required ?? field?.required,
    "aria-describedby": joinIds(own["aria-describedby"], field?.describedBy),
    "aria-invalid": own["aria-invalid"] ?? (field?.invalid ? true : undefined),
  };
}

/** Join id lists, dropping empties. */
export function joinIds(...ids: (string | undefined)[]): string | undefined {
  const joined = ids.filter(Boolean).join(" ");
  return joined === "" ? undefined : joined;
}
