import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export interface DescriptionListProps extends ComponentPropsWithRef<"dl"> {
  /** Classes for the wrapper the list's container query measures. */
  wrapperClassName?: string;
}

/**
 * A short set of named values (`<dl>`): a build's version and commit, a
 * project's capacity and site. Extension (ARCHITECTURE §8.4): the design
 * system has no description list yet, so it is drawn from existing tokens.
 *
 * It responds to its container, not the viewport: in a narrow one each term
 * sits above its value; from the `tablet` container width the term takes the
 * first of three columns and the value the other two, and from `desktop` the
 * first of four. Fill it with `DescriptionItem`s, or with
 * `DescriptionTerm` and `DescriptionDetails` directly.
 */
export function DescriptionList({
  wrapperClassName,
  className,
  ...props
}: DescriptionListProps) {
  return (
    // A component can't query its own size, so a wrapper is the container.
    <div className={cn("@container", wrapperClassName)}>
      <dl
        className={cn(
          "font-body text-body text-ink",
          "@tablet:grid @tablet:grid-cols-3 @tablet:items-baseline @tablet:gap-x-4 @tablet:gap-y-3",
          "@desktop:grid-cols-4",
          className,
        )}
        {...props}
      />
    </div>
  );
}

/**
 * One term with its value (or values), grouped in a `<div>` as HTML allows.
 * It spans the list's row and shares its columns.
 */
export function DescriptionItem({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "not-first:mt-3",
        "@tablet:col-span-full @tablet:mt-0 @tablet:grid @tablet:grid-cols-subgrid @tablet:items-baseline @tablet:gap-y-1",
        className,
      )}
      {...props}
    />
  );
}

/** The name (`<dt>`): `field-label` (12px) in `text-muted`. */
export function DescriptionTerm({
  className,
  ...props
}: ComponentPropsWithRef<"dt">) {
  return (
    <dt
      className={cn(
        "font-body text-field-label text-muted",
        // Between pairs written without an item, as DescriptionItem spaces them.
        "[dd+&]:mt-3 @tablet:col-start-1 @tablet:[dd+&]:mt-0",
        className,
      )}
      {...props}
    />
  );
}

export interface DescriptionDetailsProps extends ComponentPropsWithRef<"dd"> {
  /** A figure: Barlow Semi Condensed (`data`) with tabular numerals, as in `NumCell`. */
  numeric?: boolean;
}

/**
 * The value (`<dd>`): `body` in ink, or `data` with `numeric`. Long text and
 * unbroken strings such as commit hashes wrap rather than overflow.
 */
export function DescriptionDetails({
  numeric = false,
  className,
  ...props
}: DescriptionDetailsProps) {
  return (
    <dd
      className={cn(
        "m-0 min-w-0 wrap-anywhere",
        "[dd+&]:mt-1 @tablet:col-start-2 @tablet:-col-end-1 @tablet:[dd+&]:mt-0",
        numeric && "font-dense text-data tabular-nums",
        className,
      )}
      {...props}
    />
  );
}
