import type { ComponentPropsWithRef } from "react";
import { DropdownMenu as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { Kbd } from "../Kbd/Kbd.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * A menu of actions opened from a button. Keep it to actions, one level.
 * Not modal by default: focus moves into the menu and Escape or Tab closes
 * it, but the page behind is not hidden from screen readers while its trigger
 * can still take focus.
 */
export function Menu({
  modal = false,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Root>) {
  return <Primitive.Root modal={modal} {...props} />;
}

/** The button that opens the menu: pass your `Button` with `asChild`. */
export const MenuTrigger = Primitive.Trigger;

/** Groups items under a `MenuLabel`. */
export const MenuGroup = Primitive.Group;

/** The floating menu, aligned to its trigger's end. */
export function MenuContent({
  className,
  align = "end",
  sideOffset = floatingOffset,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        align={align}
        sideOffset={sideOffset}
        {...props}
        className={cn(
          sheetClasses,
          floatingMotion,
          "min-w-menu-min-width p-1",
          className,
        )}
      />
    </Primitive.Portal>
  );
}

export interface MenuItemProps extends ComponentPropsWithRef<
  typeof Primitive.Item
> {
  /** A destructive action: last, after a `MenuSeparator`; confirm it with a Dialog. */
  danger?: boolean;
  /** A shortcut that does the same, shown at the end: "⌘D". */
  shortcut?: string;
}

/**
 * One action, 44px tall on touch. Icons are optional, but give one to every
 * item in the menu or to none.
 */
export function MenuItem({
  danger = false,
  shortcut,
  asChild,
  className,
  children,
  ...props
}: MenuItemProps) {
  return (
    <Primitive.Item
      asChild={asChild}
      {...props}
      className={cn(
        "flex min-h-menu-item-height w-full cursor-pointer items-center gap-2 rounded-xs px-2 text-md no-underline outline-hidden select-none",
        "data-disabled:pointer-events-none data-disabled:text-disabled",
        "pointer-coarse:min-h-touch [&_svg]:shrink-0",
        danger
          ? "text-danger data-highlighted:bg-danger-subtle"
          : "text-default data-highlighted:bg-state-hover data-highlighted:text-strong not-data-disabled:[&_svg]:text-muted",
        className,
      )}
    >
      {asChild || !shortcut ? (
        children
      ) : (
        <>
          {children}
          <Kbd className="ml-auto">{shortcut}</Kbd>
        </>
      )}
    </Primitive.Item>
  );
}

/** A hairline between groups. */
export function MenuSeparator({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      {...props}
      className={cn("-mx-1 my-1 border-t border-default", className)}
    />
  );
}

/** A quiet name over a group of items. */
export function MenuLabel({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Label>) {
  return (
    <Primitive.Label
      {...props}
      className={cn(
        "px-2 pt-1.5 pb-1 text-section-label text-muted",
        className,
      )}
    />
  );
}
