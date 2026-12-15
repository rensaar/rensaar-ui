import type { ComponentPropsWithRef } from "react";
import { cn } from "../../lib/cn.ts";

export type FormRowProps = ComponentPropsWithRef<"div">;

/**
 * Two fields that belong together, side by side: a value and its unit system,
 * from and to. They stack on a phone. Never more than two.
 */
export function FormRow({ className, ...props }: FormRowProps) {
  return (
    <div
      className={cn("grid min-w-0 gap-4 tablet:grid-cols-2", className)}
      {...props}
    />
  );
}
