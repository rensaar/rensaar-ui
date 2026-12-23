import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/**
 * An `Input` joined to a unit or prefix: put an `InputAddon` before or after
 * it. The addon is read with the label only if the label says it too, so name
 * the unit there when it matters: "Plant capacity (MWp)".
 */
export function InputGroup({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex rounded-sm [&>input]:relative [&>input:focus]:z-1",
        // The whole group darkens together.
        "[&:hover:not(:has(:disabled))>:not(:focus,[aria-invalid=true])]:border-control",
        "[&>input:not(:first-child)]:rounded-l-none [&>input:not(:last-child)]:rounded-r-none",
        // The same for an input in a box with its accepted mark.
        "[&>div:focus-within]:z-1 [&:hover:not(:has(:disabled))>div>input:not(:focus,[aria-invalid=true])]:border-control",
        "[&>div:not(:first-child)>input]:rounded-l-none [&>div:not(:last-child)>input]:rounded-r-none",
        className,
      )}
      {...props}
    />
  );
}

/** A unit or prefix on an input: "MWp", "₹", "https://". */
export function InputAddon({
  className,
  ...props
}: ComponentPropsWithRef<"span">) {
  return (
    <span
      className={cn(
        "flex items-center border border-field bg-muted px-3 text-md text-muted shadow-field-rest transition-control",
        "first:rounded-l-sm first:border-r-0 last:rounded-r-sm last:border-l-0",
        className,
      )}
      {...props}
    />
  );
}
