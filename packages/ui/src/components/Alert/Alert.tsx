import type { ComponentPropsWithRef, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { type StatusTone, statusStyles } from "./status.ts";

export interface AlertProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  tone?: StatusTone;
  /** What happened, in the status colour. */
  title?: ReactNode;
  /** What to do next. */
  children?: ReactNode;
}

/**
 * `.alert`: an inline message on its status tint, framed in the status
 * colour, with the status icon. It stays until the cause is gone. Give it
 * `role="alert"` for an error that appears after an action and
 * `role="status"` for the rest.
 */
export function Alert({
  tone = "info",
  title,
  children,
  className,
  ...props
}: AlertProps) {
  const s = statusStyles[tone];
  return (
    <div
      {...props}
      className={cn(
        "flex items-start gap-x-2 border p-3 font-body text-input-text text-ink",
        s.surface,
        className,
      )}
    >
      <Icon
        icon={s.icon}
        size="status"
        className={cn("mt-status-icon-offset shrink-0", s.ink)}
      />
      <div className="min-w-0 flex-1">
        {title ? (
          <div
            className={cn(
              "mb-alert-title-gap font-heading text-heading-5",
              s.ink,
            )}
          >
            {title}
          </div>
        ) : null}
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
}
