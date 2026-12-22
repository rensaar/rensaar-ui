import type { ComponentPropsWithRef, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { type StatusTone, statusStyles } from "./status.ts";

export interface AlertProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  tone?: StatusTone;
  /** What happened. Only when there is also a body. */
  title?: ReactNode;
  /** What happened when there is no title, or what to do next. */
  children?: ReactNode;
  /** One or two links under the text: "Review strings". */
  actions?: ReactNode;
  /** Shows a dismiss button. Leave it out while the cause remains. */
  onDismiss?: () => void;
  /** The dismiss button's name. Default "Dismiss". */
  dismissLabel?: string;
}

/**
 * An inline message about a page or a section, in the flow of the content.
 * Give it `role="alert"` for an error that appears after an action and
 * `role="status"` for the rest.
 */
export function Alert({
  tone = "info",
  title,
  children,
  actions,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  ...props
}: AlertProps) {
  const s = statusStyles[tone];
  return (
    <div
      {...props}
      className={cn(
        "flex items-start gap-3 rounded-md border px-4 py-3 font-sans text-md text-default",
        // `:where` keeps this weaker than a class, so a Button that is a link
        // keeps its own look.
        "[:where(&)_a]:underline [:where(&)_a]:underline-offset-link",
        s.surface,
        className,
      )}
    >
      <Icon icon={s.icon} className={cn("mt-0.5 shrink-0", s.ink)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title ? (
          <div className="font-semibold text-strong">{title}</div>
        ) : null}
        {children ? <div>{children}</div> : null}
        {actions ? (
          <div className="mt-2 flex flex-wrap gap-3 font-medium [&_a]:touch-area">
            {actions}
          </div>
        ) : null}
      </div>
      {onDismiss ? (
        <Button
          variant="ghost"
          size="sm"
          iconOnly
          aria-label={dismissLabel}
          onClick={onDismiss}
        >
          <Icon icon={X} />
        </Button>
      ) : null}
    </div>
  );
}
