import { component } from "@rensaar/tokens";
import { cn } from "../../lib/cn.ts";
import { checkPath } from "./choice-classes.ts";

/**
 * A checkbox to look at, for an option that is itself the control, such as one
 * in a list of several choices. The option says whether it is chosen.
 */
export function CheckboxMark({
  checked,
  indeterminate = false,
  disabled = false,
  className,
}: {
  checked: boolean;
  /** Some of what it stands for is chosen: a dash. */
  indeterminate?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-choice-size shrink-0 items-center justify-center rounded-xs border",
        disabled
          ? "border-default bg-muted text-disabled"
          : checked || indeterminate
            ? "border-brand bg-brand text-on-brand shadow-choice-on"
            : "border-control bg-surface shadow-field",
        className,
      )}
    >
      {indeterminate ? (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-icon-2xs">
          <path d="M4 10h16v4H4z" />
        </svg>
      ) : checked ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-icon-2xs"
        >
          <path strokeWidth={component["check-tick-weight"]} d={checkPath} />
        </svg>
      ) : null}
    </span>
  );
}
