import type { ComponentPropsWithRef, ReactNode } from "react";
import { X } from "lucide-react";
import { Toast as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { type StatusTone, statusStyles } from "../Alert/status.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * Wrap the app (once) so toasts can be shown. Success and info toasts
 * dismiss themselves after `duration` (5 seconds, as the Toast card says);
 * errors stay until dismissed.
 */
export function ToastProvider({
  duration = 5000,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Provider>) {
  return <Primitive.Provider duration={duration} {...props} />;
}

/**
 * Where toasts stack: bottom-right, `space-2` apart, newest at the bottom;
 * across the bottom of the screen on mobile. Render it once, inside the
 * provider. F8 moves focus to it.
 */
export function ToastViewport({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Viewport>) {
  return (
    <Primitive.Viewport
      {...props}
      className={cn(
        "fixed inset-x-3 bottom-3 z-50 m-0 grid list-none gap-2 p-0",
        "tablet:inset-x-auto tablet:right-4 tablet:bottom-4 tablet:w-toast-width",
        className,
      )}
    />
  );
}

export interface ToastProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Root>,
  "type" | "title"
> {
  tone?: StatusTone;
  /** One sentence about what just happened. */
  children: ReactNode;
  /** At most one action, such as "Undo": a ghost `Button`. */
  action?: ReactNode;
  /** What the action does, for screen readers (Radix needs it with `action`). */
  actionAltText?: string;
  /** The dismiss button's label. */
  dismissLabel?: string;
}

/**
 * `.toast`: a transient message on the ground, at `shadow-md`, with its
 * status icon (the only colour) and a dismiss button. Errors are announced
 * at once and stay until dismissed. Control it with `open` and
 * `onOpenChange`.
 */
export function Toast({
  tone = "info",
  children,
  action,
  actionAltText,
  dismissLabel = "Dismiss",
  duration,
  className,
  ...props
}: ToastProps) {
  const s = statusStyles[tone];
  const error = tone === "error";
  return (
    <Primitive.Root
      type={error ? "foreground" : "background"}
      duration={error ? Infinity : duration}
      {...props}
      className={cn(
        "flex w-full items-start gap-x-2 border border-divider bg-bg p-3 font-body text-input-text text-ink shadow-md",
        className,
      )}
    >
      <Icon
        icon={s.icon}
        size="status"
        className={cn("mt-status-icon-offset shrink-0", s.ink)}
      />
      <Primitive.Description className="min-w-0 flex-1">
        {children}
      </Primitive.Description>
      {action ? (
        <Primitive.Action altText={actionAltText ?? ""} asChild>
          {action}
        </Primitive.Action>
      ) : null}
      <Primitive.Close asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={dismissLabel}
          className="-m-2 text-ink"
        >
          <Icon icon={X} size="iconButton" />
        </Button>
      </Primitive.Close>
    </Primitive.Root>
  );
}
