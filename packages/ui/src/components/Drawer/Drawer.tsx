import type { ComponentPropsWithRef } from "react";
import { Dialog as Primitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/** The drawer's state. Pass `open` and `onOpenChange` to control it. */
export const Drawer = Primitive.Root;
/** Opens the drawer. Use `asChild` with a `Button`. */
export const DrawerTrigger = Primitive.Trigger;
/** Closes the drawer. Use `asChild` with a `Button`. */
export const DrawerClose = Primitive.Close;

export type DrawerContentProps = ComponentPropsWithRef<
  typeof Primitive.Content
>;

/**
 * `.drawer-backdrop` + `.drawer`: a side panel over the page, for one item's
 * details or a short edit. A floating sheet, not a framed object: the ground,
 * a hairline on its inner edge and `shadow-lg` over `color-scrim`, no corner
 * marks. `drawer-width` wide and full height on the right from 600px; below
 * that a full-width bottom sheet, at most `drawer-max-height` tall. It traps
 * focus, closes on Escape and returns focus to its trigger. It appears in
 * place: nothing slides in.
 */
export function DrawerContent({
  className,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 flex items-end bg-scrim tablet:items-stretch tablet:justify-end">
        <Primitive.Content
          className={cn(
            "flex max-h-drawer-max-height w-full flex-col border-t border-divider bg-bg text-ink shadow-lg",
            "tablet:max-h-none tablet:w-drawer-width tablet:max-w-full tablet:border-t-0 tablet:border-l",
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

/**
 * `.drawer-head`: the title and a close button (a ghost icon button with
 * Lucide `x`) over a hairline.
 */
export function DrawerHeader({
  closeLabel = "Close",
  className,
  children,
  ...props
}: DrawerHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 border-b border-divider px-4 py-3",
        className,
      )}
      {...props}
    >
      <div className="min-w-0">{children}</div>
      <Primitive.Close asChild>
        <Button variant="ghost" size="icon" aria-label={closeLabel}>
          <Icon icon={X} size="iconButton" />
        </Button>
      </Primitive.Close>
    </div>
  );
}

/** `.drawer-title`: names the drawer. Barlow Condensed 20px. */
export function DrawerTitle({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      className={cn(
        "m-0 font-heading text-heading-4 font-semibold text-ink",
        className,
      )}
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
      className={cn("m-0 font-body text-body-sm text-muted", className)}
      {...props}
    />
  );
}

/** `.drawer-body`: the content, 14px, scrolling on its own. */
export function DrawerBody({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex-1 overflow-y-auto p-4 font-body text-input-text",
        className,
      )}
      {...props}
    />
  );
}

/**
 * `.drawer-actions`: buttons at the end over a hairline, the main action
 * last. On mobile they stack full width with the main action on top.
 */
export function DrawerActions({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-divider px-4 py-3 *:w-full tablet:flex-row tablet:justify-end tablet:*:w-auto",
        className,
      )}
      {...props}
    />
  );
}
