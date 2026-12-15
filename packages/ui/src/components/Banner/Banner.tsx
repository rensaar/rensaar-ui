import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

/**
 * A full-width brand bar at the top of the app for an account-wide message,
 * such as a trial ending. One at a time, with one link. For a message about
 * one page or section use an `Alert`.
 */
export function Banner({ className, ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 bg-brand px-6 py-2.5 font-sans text-md text-on-brand",
        "[&_a]:shrink-0 [&_a]:touch-area [&_a]:font-medium [&_a]:text-inherit [&_a]:underline [&_a:focus-visible]:outline-current",
        className,
      )}
      {...props}
    />
  );
}
