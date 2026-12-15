import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface DescriptionListProps extends ComponentPropsWithRef<"dl"> {
  /** Classes for the wrapper the list's container query measures. */
  wrapperClassName?: string;
}

/**
 * An object's details as labels and values (`<dl>`), a hairline under each.
 * The labels take two fifths of a narrow container, and a fixed column from
 * the `tablet` container width. Fill it with `DescriptionItem`s.
 */
export function DescriptionList({
  wrapperClassName,
  className,
  ...props
}: DescriptionListProps) {
  return (
    // A component can't query its own size, so a wrapper is the container.
    <div className={cn("@container", wrapperClassName)}>
      <dl className={cn("font-sans text-md", className)} {...props} />
    </div>
  );
}

/** One label with its value (or values). */
export function DescriptionItem({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "grid grid-cols-details gap-x-3 gap-y-1 py-2.5 not-last:border-b not-last:border-default @tablet:grid-cols-details-wide @tablet:gap-x-0",
        className,
      )}
      {...props}
    />
  );
}

/** The label (`<dt>`): one to three words. */
export function DescriptionTerm({
  className,
  ...props
}: ComponentPropsWithRef<"dt">) {
  return <dt className={cn("text-muted", className)} {...props} />;
}

export interface DescriptionDetailsProps extends ComponentPropsWithRef<"dd"> {
  /** A figure, in tabular numerals. */
  numeric?: boolean;
}

/**
 * The value (`<dd>`). Put an ID in `<code>`. Long text and unbroken strings
 * such as commit hashes wrap rather than overflow.
 */
export function DescriptionDetails({
  numeric = false,
  className,
  ...props
}: DescriptionDetailsProps) {
  return (
    <dd
      className={cn(
        "col-start-2 min-w-0 wrap-anywhere text-strong",
        numeric && "tabular-nums",
        className,
      )}
      {...props}
    />
  );
}
