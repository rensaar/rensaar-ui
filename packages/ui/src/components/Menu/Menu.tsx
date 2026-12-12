import type { ComponentPropsWithRef } from "react";
import { DropdownMenu as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { floatingOffset, sheetClasses } from "../../lib/floating.ts";

// No "use client" here: these wrap Radix parts, which carry their own.

/**
 * A menu of actions opened from a button. Keep it to actions, one level.
 * Not modal by default, like the design system's app template: focus moves
 * into the menu and Escape or Tab closes it, but the page behind is not
 * hidden from screen readers while its trigger can still take focus.
 */
export function Menu({
  modal = false,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Root>) {
  return <Primitive.Root modal={modal} {...props} />;
}

/** The button that opens the menu: pass your `Button` with `asChild`. */
export const MenuTrigger = Primitive.Trigger;

/**
 * `.menu`: a floating sheet, at least `menu-min-width`, aligned to the
 * trigger's end, `space-1` below it.
 */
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
        className={cn(sheetClasses, "min-w-menu-min-width py-1", className)}
      />
    </Primitive.Portal>
  );
}

export interface MenuItemProps extends ComponentPropsWithRef<
  typeof Primitive.Item
> {
  /** A destructive action: last, after a `MenuSeparator`; confirm it with a Dialog. */
  danger?: boolean;
}

/**
 * `.menu-item`: 14px, `menu-item-min-height` tall (44px on touch), with an
 * optional 16px icon first. The highlighted item fills `accent-100` with
 * `accent-700` text; a disabled one drops to 45%.
 */
export function MenuItem({
  danger = false,
  className,
  ...props
}: MenuItemProps) {
  return (
    <Primitive.Item
      {...props}
      className={cn(
        "flex min-h-menu-item-min-height w-full cursor-pointer items-center gap-2 px-3 font-body text-input-text text-ink outline-none select-none",
        "data-disabled:pointer-events-none data-disabled:opacity-45",
        "pointer-coarse:min-h-touch [&_svg]:shrink-0",
        danger
          ? "text-error data-highlighted:bg-error-100 data-highlighted:text-error-800"
          : "data-highlighted:bg-accent-100 data-highlighted:text-accent-700",
        className,
      )}
    />
  );
}

/** `.menu-sep`: a hairline between groups. */
export function MenuSeparator({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Separator>) {
  return (
    <Primitive.Separator
      {...props}
      className={cn("my-1 border-t border-divider", className)}
    />
  );
}
