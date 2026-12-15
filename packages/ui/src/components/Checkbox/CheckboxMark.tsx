import { cn } from "../../lib/cn.ts";
import { checkPath } from "./choice-classes.ts";

/**
 * A checkbox to look at, for an option that is itself the control, such as one
 * in a list of several choices. The option says whether it is chosen.
 */
export function CheckboxMark({
  checked,
  disabled = false,
  className,
}: {
  checked: boolean;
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
          : checked
            ? "border-brand bg-brand text-on-brand shadow-choice-on"
            : "border-control bg-surface shadow-field",
        className,
      )}
    >
      {checked ? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-icon-2xs"
        >
          <path strokeWidth="3.5" d={checkPath} />
        </svg>
      ) : null}
    </span>
  );
}
