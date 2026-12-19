import { component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { checkPath } from "../Checkbox/choice-classes.ts";

export interface CheckboxMarkProps {
  checked: boolean;
  /** Some of what it stands for is chosen: a dash. */
  indeterminate?: boolean;
  disabled?: boolean;
  /** Left open in a group that is in error. */
  invalid?: boolean;
  className?: string;
}

const glyph =
  "absolute inset-0 m-auto size-icon-2xs choice-glyph data-on:choice-glyph-on motion-reduce:transition-none";

/**
 * A checkbox to look at, in a row that is itself the control, such as an
 * option in a list of several choices. The row says what is chosen, and shows
 * focus. Put it straight inside the row: hovering the row, or `data-active` on
 * it, darkens an empty box's edge.
 */
export function CheckboxMark({
  checked,
  indeterminate = false,
  disabled = false,
  invalid = false,
  className,
}: CheckboxMarkProps) {
  const on = checked || indeterminate;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative inline-flex size-choice-size shrink-0 rounded-xs border transition-control",
        disabled
          ? "border-default bg-muted text-disabled"
          : on
            ? "border-brand bg-brand text-on-brand shadow-choice-on"
            : [
                "bg-surface shadow-field",
                invalid ? "border-danger" : "border-control choice-in-row",
              ],
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        data-on={(checked && !indeterminate) || undefined}
        className={glyph}
      >
        <path strokeWidth={component["check-tick-weight"]} d={checkPath} />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        data-on={indeterminate || undefined}
        className={glyph}
      >
        <path d="M4 10h16v4H4z" />
      </svg>
    </span>
  );
}
