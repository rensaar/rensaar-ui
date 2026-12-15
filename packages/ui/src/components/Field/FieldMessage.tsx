import type { ComponentPropsWithRef } from "react";
import { CircleX } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export type FieldHelpProps = ComponentPropsWithRef<"p">;

/** A hint below the control. */
export function FieldHelp({ className, ...props }: FieldHelpProps) {
  return (
    <p className={cn("font-sans text-sm text-muted", className)} {...props} />
  );
}

export type FieldErrorProps = ComponentPropsWithRef<"p">;

/**
 * How to fix what went wrong: "Enter all 15 characters."
 */
export function FieldError({ className, children, ...props }: FieldErrorProps) {
  return (
    <p
      className={cn(
        "flex items-center gap-1.5 font-sans text-sm text-danger",
        className,
      )}
      {...props}
    >
      <Icon icon={CircleX} size="sm" />
      {children}
    </p>
  );
}
