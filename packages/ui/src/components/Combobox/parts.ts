import { cn } from "../../lib/cn.ts";
import { sheetClasses } from "../../lib/floating.ts";

/** The floating sheet the list sits in. */
export const sheetPosition = cn(
  sheetClasses,
  "absolute inset-x-0 top-full mt-1 bg-surface-raised",
);

/**
 * The list itself scrolls, so that it is the combobox's popup: dragging its
 * scrollbar keeps focus in the field, and the options stay reachable from the
 * keyboard through the field (axe exempts a combobox popup from needing focus).
 */
export function listClasses(hasOptions: boolean) {
  return cn("max-h-listbox-max-height overflow-y-auto", hasOptions && "p-1");
}

/** The props that name the list: by the Field's label, or by the input's own `aria-label`. */
export function naming(
  labelId: string | undefined,
  ariaLabel: string | undefined,
  ariaLabelledBy: string | undefined,
): { "aria-labelledby"?: string; "aria-label"?: string } {
  const by = ariaLabelledBy ?? labelId;
  return by
    ? { "aria-labelledby": by, "aria-label": undefined }
    : { "aria-labelledby": undefined, "aria-label": ariaLabel };
}

export const emptyClasses = "px-3 py-2 text-md text-muted";
