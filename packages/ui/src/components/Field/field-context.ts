"use client";

import { createContext, useContext } from "react";

/** What a Field tells the control inside it. */
export interface FieldContextValue {
  id: string;
  /** The label's id, for controls whose popup is named by it (Combobox). */
  labelId: string;
  /** Ids of the help and error messages, space separated. */
  describedBy: string | undefined;
  invalid: boolean;
  disabled: boolean | undefined;
  required: boolean | undefined;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

/** The surrounding Field, if any. */
export function useField(): FieldContextValue | null {
  return useContext(FieldContext);
}

/** Join id lists, dropping empties. */
export function joinIds(...ids: (string | undefined)[]): string | undefined {
  const joined = ids.filter(Boolean).join(" ");
  return joined === "" ? undefined : joined;
}
