import type { ComponentPropsWithRef } from "react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { scrimClasses } from "../../lib/floating.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/** The drawer's state. Pass `open` and `onOpenChange` to control it. */
export const Drawer = Primitive.Root;
/** Opens the drawer. Use `asChild` with a `Button`. */
export const DrawerTrigger = Primitive.Trigger;
/** Closes the drawer. Use `asChild` with a `Button`. */
export const DrawerClose = Primitive.Close;

export interface DrawerContentProps extends ComponentPropsWithRef<
  typeof Primitive.Content
> {
  /**
   * `left` is for a panel that is docked on the left of wider screens, such as
   * a `LayerPanel`: it slides in from there, and from the bottom on a phone.
   */
  side?: "right" | "left";
}

/**
 * A panel that slides in from the right, for one item's details or a form of
 * up to about eight fields, without leaving the page. On a phone it fills
 * the screen. It traps focus, closes on Escape and returns focus to its
 * trigger.
 */
export function DrawerContent({
  side = "right",
  className,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn(
          scrimClasses,
          "flex overflow-hidden",
          side === "left" ? "items-end tablet:items-stretch" : "justify-end",
        )}
      >
        <Primitive.Content
          className={cn(
            "flex w-full flex-col bg-surface-overlay font-sans text-md text-default shadow-xl outline-hidden",
            side === "left"
              ? "h-3/4 animate-sheet overflow-hidden rounded-t-lg tablet:h-full tablet:w-canvas-panel-width tablet:animate-nav-sheet tablet:rounded-none tablet:border-r tablet:border-elevated"
              : "h-full animate-drawer tablet:w-drawer-width tablet:border-l tablet:border-elevated",
            "data-[state=closed]:animate-exit motion-reduce:animate-fade",
            className,
          )}
          {...props}
        >
          {children}
        </Primitive.Content>
      </Primitive.Overlay>
    </Primitive.Portal>
  );
}

export interface DrawerHeaderProps extends ComponentPropsWithRef<"div"> {
  /** The close button's accessible name. Default "Close". */
  closeLabel?: string;
}

/** The title, and a button that closes the drawer. */
export function DrawerHeader({
  closeLabel = "Close",
  className,
  children,
  ...props
}: DrawerHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-b border-default px-5 py-4",
        className,
      )}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>
      <Primitive.Close asChild>
        <HintedButton label={closeLabel} />
      </Primitive.Close>
    </div>
  );
}

/** Names the drawer. */
export function DrawerTitle({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      className={cn("text-lg font-semibold text-strong", className)}
      {...props}
    />
  );
}

/** A line under the title, read out when the drawer opens. */
export function DrawerDescription({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      className={cn("text-sm text-muted", className)}
      {...props}
    />
  );
}

/** The content, scrolling on its own. */
export function DrawerBody({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-1 flex-col gap-5 overflow-y-auto p-5",
        className,
      )}
      {...props}
    />
  );
}

/** The buttons, always in view: Cancel, then the action. */
export function DrawerActions({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex justify-end gap-2 border-t border-default px-5 pt-3 pb-safe tablet:pb-3",
        className,
      )}
      {...props}
    />
  );
}
