import type { ComponentPropsWithRef } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";

export type FieldHelpProps = ComponentPropsWithRef<"p">;

/** `.field-help`: a hint below the control, 12px in `text-muted`. */
export function FieldHelp({ className, ...props }: FieldHelpProps) {
  return (
    <p
      className={cn(
        "mt-1 block font-body text-field-label text-muted",
        className,
      )}
      {...props}
    />
  );
}

export type FieldErrorProps = ComponentPropsWithRef<"p">;

/**
 * `.field-error`: what to fix, in `error`, after a 14px `circle-alert`.
 * Say what to fix, not just that something is wrong.
 */
export function FieldError({ className, children, ...props }: FieldErrorProps) {
  return (
    <p
      className={cn(
        "mt-1 flex items-center gap-1 font-body text-field-label text-error",
        className,
      )}
      {...props}
    >
      <Icon icon={CircleAlert} size="button" />
      {children}
    </p>
  );
}
