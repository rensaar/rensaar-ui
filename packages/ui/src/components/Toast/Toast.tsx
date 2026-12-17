import type { ComponentPropsWithRef, ReactNode } from "react";
import { Toast as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import { type StatusTone, statusStyles } from "../Alert/status.ts";
import { Icon } from "../Icon/Icon.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * Wrap the app (once) so toasts can be shown. They leave after
 * `duration`, 5 seconds, and stay while hovered or focused; a `danger` toast
 * stays until dismissed.
 */
export function ToastProvider({
  duration = 5000,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Provider>) {
  return <Primitive.Provider duration={duration} {...props} />;
}

export interface ToastViewportProps extends ComponentPropsWithRef<
  typeof Primitive.Viewport
> {
  /**
   * "map" on a page with a `SiteMap`, given to its `toasts`: at the foot of
   * the map, above the attribution. Default "screen".
   */
  within?: "screen" | "map";
}

/**
 * Where toasts stack: bottom-right, newest at the bottom, at most three in
 * view; across the bottom of the screen on mobile. Render it once, inside
 * the provider. F8 moves focus to it.
 */
export function ToastViewport({
  within = "screen",
  className,
  ...props
}: ToastViewportProps) {
  return (
    <Primitive.Viewport
      {...props}
      className={cn(
        "z-toast flex flex-col gap-2 outline-hidden *:nth-last-[n+4]:hidden",
        within === "map"
          ? "absolute inset-x-3 bottom-map-foot mx-auto max-w-toast-width @max-tablet/map:bottom-map-foot-narrow"
          : "fixed inset-x-4 bottom-4 tablet:inset-x-auto tablet:right-4 tablet:w-toast-width",
        className,
      )}
    />
  );
}

interface ToastBaseProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Root>,
  "type" | "title"
> {
  tone?: StatusTone;
  /** What just happened, in the past tense with no full stop: "Layout exported". */
  children: ReactNode;
  /** A second line naming the object: "Pavagada Phase 2, revision C". */
  description?: ReactNode;
  /** Inverted, for a toast with "Undo". */
  inverse?: boolean;
  /** The dismiss button's label. */
  dismissLabel?: string;
}

/** An action needs its words for screen readers, or Radix leaves it out. */
export type ToastProps = ToastBaseProps &
  (
    | {
        /** At most one action, such as "Undo": a `link` `Button`. */
        action: ReactNode;
        /** What the action does, for someone who can't reach it in time: "Undo from the project's menu". */
        actionAltText: string;
      }
    | { action?: undefined; actionAltText?: undefined }
  );

/**
 * A brief confirmation that leaves by itself. `tone="danger"` is only for a
 * background job that failed while the person was elsewhere: it stays until
 * dismissed. An error in the page or form at hand is an `Alert` or a field
 * error. Control it with `open` and `onOpenChange`.
 */
export function Toast({
  tone = "info",
  children,
  description,
  inverse = false,
  action,
  actionAltText,
  dismissLabel = "Dismiss",
  duration,
  className,
  ...props
}: ToastProps) {
  const s = statusStyles[tone];
  const error = tone === "danger";
  const act = action ? (
    <Primitive.Action
      altText={actionAltText}
      asChild
      className={inverse ? "text-brand-text-on-inverse" : undefined}
    >
      {action}
    </Primitive.Action>
  ) : null;
  return (
    <Primitive.Root
      type={error ? "foreground" : "background"}
      duration={error ? Infinity : duration}
      {...props}
      className={cn(
        "flex w-full items-start gap-3 rounded-md border px-4 py-3 font-sans text-md shadow-lg",
        "animate-toast data-[state=closed]:animate-exit motion-reduce:animate-fade",
        inverse
          ? // Its own ring is drawn on the page, so only what is inside changes.
            "border-transparent bg-surface-inverse text-on-inverse *:focus-on-inverse"
          : "border-elevated bg-surface-overlay text-default",
        className,
      )}
    >
      {inverse ? null : <Icon icon={s.icon} size="lg" className={s.ink} />}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <Primitive.Title
          className={cn(
            "font-medium",
            inverse ? "text-on-inverse" : "text-strong",
          )}
        >
          {children}
        </Primitive.Title>
        {description ? (
          <Primitive.Description
            className={cn(
              "text-sm",
              inverse ? "text-on-inverse-muted" : "text-muted",
            )}
          >
            {description}
          </Primitive.Description>
        ) : null}
        {error && act ? <div className="mt-0.5 flex">{act}</div> : null}
      </div>
      {error ? null : act}
      <Primitive.Close asChild>
        <HintedButton
          label={dismissLabel}
          className={cn(
            // Beside one line, the button doesn't make the toast taller.
            !description && "-my-1",
            inverse &&
              "text-on-inverse hover:bg-inverse-hover active:bg-inverse-hover",
          )}
        />
      </Primitive.Close>
    </Primitive.Root>
  );
}
