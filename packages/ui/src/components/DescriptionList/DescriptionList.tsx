import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface DescriptionListProps extends ComponentPropsWithRef<"dl"> {
  /** `sm` for a panel beside the work, such as an `Inspector` or a hover card. */
  size?: "sm" | "md";
  /** Classes for the wrapper the list's container query measures. */
  wrapperClassName?: string;
}

/**
 * An object's details as labels and values (`<dl>`), a hairline under each.
 * The labels take two fifths of a narrow container, and a fixed column from
 * the `tablet` container width. Fill it with `DescriptionItem`s.
 */
export function DescriptionList({
  size = "md",
  wrapperClassName,
  className,
  ...props
}: DescriptionListProps) {
  return (
    // A component can't query its own size, so a wrapper is the container.
    <div className={cn("@container", wrapperClassName)}>
      <dl
        data-size={size}
        className={cn(
          "group/details font-sans",
          size === "sm" ? "text-sm" : "text-md",
          className,
        )}
        {...props}
      />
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
        // A narrow panel keeps the fixed column, so values line up panel to panel.
        "group-data-[size=sm]/details:py-1.5 tablet:group-data-[size=sm]/details:grid-cols-details-wide tablet:group-data-[size=sm]/details:gap-x-0",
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
