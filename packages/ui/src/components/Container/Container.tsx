import type { ComponentPropsWithRef } from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";

export interface ContainerProps extends ComponentPropsWithRef<"div"> {
  /** Use your own element (`<main>`, `<header>`…) instead of a `div`. */
  asChild?: boolean;
}

/**
 * The page column (`.container`): centred, at most `container-max` (1280px)
 * wide, with the viewport's page margin on each side (20.4 / 27.2 / 54.4px).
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
        "mx-auto w-full max-w-page px-margin-mobile tablet:px-margin-tablet desktop:px-margin-desktop",
        className,
      )}
      {...props}
    />
  );
}
