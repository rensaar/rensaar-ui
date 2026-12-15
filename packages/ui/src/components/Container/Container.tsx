import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export interface ContainerProps extends ComponentPropsWithRef<"div"> {
  /** Use your own element (`<main>`, `<header>`…) instead of a `div`. */
  asChild?: boolean;
}

/**
 * The page column: centred, at most `container-app`
 * wide, with the viewport's page margin on each side.
 */
export function Container({
  asChild = false,
  className,
  ...props
}: ContainerProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      className={cn(
        "mx-auto w-full max-w-app px-margin-mobile tablet:px-margin-tablet desktop:px-margin-desktop",
        className,
      )}
      {...props}
    />
  );
}
