"use client";

import { createContext, useContext } from "react";

/** Shared by RadioGroup and SegmentedControl: one native radio set. */
export interface ChoiceContextValue {
  name: string;
  value: string | undefined;
  defaultValue: string | undefined;
  onValueChange: ((value: string) => void) | undefined;
  disabled: boolean | undefined;
  required: boolean | undefined;
  /** The group is in error. */
  invalid: boolean;
}

export const ChoiceContext = createContext<ChoiceContextValue | null>(null);

export function useChoice(component: string): ChoiceContextValue {
  const ctx = useContext(ChoiceContext);
  if (!ctx) throw new Error(`<${component}> must be inside its group.`);
  return ctx;
}

/** Native radio props for one option, controlled or not as the group is. */
export function radioProps(
  ctx: ChoiceContextValue,
  value: string,
  disabled?: boolean,
) {
  return {
    type: "radio" as const,
    name: ctx.name,
    value,
    disabled: disabled ?? ctx.disabled,
    required: ctx.required,
    ...(ctx.value === undefined
      ? { defaultChecked: ctx.defaultValue === value }
      : { checked: ctx.value === value }),
    onChange: () => {
      ctx.onValueChange?.(value);
    },
  };
}
