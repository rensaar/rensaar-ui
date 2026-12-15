import type { ComponentPropsWithRef } from "react";
import { Dialog as Primitive } from "radix-ui";
import { X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { scrimClasses } from "../../lib/floating.ts";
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
 * A panel that slides in from the right, for one item's details or a form of
 * up to about eight fields, without leaving the page. On a phone it fills
 * the screen. It traps focus, closes on Escape and returns focus to its
 * trigger.
 */
export function DrawerContent({
  className,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn(scrimClasses, "flex justify-end overflow-hidden")}
      >
        <Primitive.Content
          className={cn(
            "flex h-full w-full flex-col bg-surface-overlay font-sans text-md text-default shadow-xl outline-hidden",
            "tablet:w-drawer-width tablet:border-l tablet:border-default",
            "animate-drawer data-[state=closed]:animate-exit motion-reduce:animate-fade",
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
        <Button variant="ghost" size="sm" iconOnly aria-label={closeLabel}>
          <Icon icon={X} />
        </Button>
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
