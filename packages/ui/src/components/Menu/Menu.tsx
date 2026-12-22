"use client";

import {
  type ComponentPropsWithRef,
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Check } from "lucide-react";
import { Dialog, DropdownMenu as Primitive, Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { Icon } from "../Icon/Icon.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import { MenuSheetContext } from "./menu-sheet-context.ts";

/** How many times the menu has opened. */
const OpeningContext = createContext(0);

/**
 * A menu of actions opened from a button. Keep it to actions, one level.
 * Not modal by default: focus moves into the menu and Escape or Tab closes
 * it, but the page behind is not hidden from screen readers while its trigger
 * can still take focus.
 */
export function Menu({
  modal = false,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Root>) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = openProp ?? ownOpen;
  // Radix keeps a closed menu while it fades out, still listening for clicks
  // outside it, so a click on the button then opened it and closed it again.
  // Each opening is a new menu instead, with its own focus.
  const [last, setLast] = useState({ open, opening: 0 });
  if (open !== last.open)
    setLast({ open, opening: last.opening + (open ? 1 : 0) });
  return (
    <OpeningContext value={last.opening}>
      <Primitive.Root
        modal={modal}
        open={open}
        onOpenChange={(next) => {
          setOwnOpen(next);
          onOpenChange?.(next);
        }}
        {...props}
      />
    </OpeningContext>
  );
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
  onCloseAutoFocus,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Content>) {
  const opening = useContext(OpeningContext);
  const latest = useRef(opening);
  useEffect(() => {
    latest.current = opening;
  }, [opening]);
  return (
    <Primitive.Portal key={opening}>
      <Primitive.Content
        align={align}
        sideOffset={sideOffset}
        // Radix names a menu after its trigger, which would win over a name given here.
        {...(props["aria-label"] ? { "aria-labelledby": undefined } : {})}
        {...props}
        onCloseAutoFocus={(event) => {
          // Open again already: the focus stays in the new menu.
          if (latest.current === opening) onCloseAutoFocus?.(event);
          else event.preventDefault();
        }}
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
  /** A shortcut that does the same, shown at the end, as a Mac prints it: "⌘D". */
  shortcut?: string;
}

/** One choice of several, of which one is on: `value` and `onValueChange`. */
export const MenuRadioGroup = Primitive.RadioGroup;

const itemClasses = [
  "flex min-h-menu-item-height w-full cursor-pointer items-center gap-2 rounded-xs px-2 text-md no-underline outline-hidden select-none",
  "data-disabled:pointer-events-none data-disabled:text-disabled",
  "pointer-coarse:min-h-touch [&_svg]:shrink-0",
];
const plainItem =
  "text-default data-highlighted:bg-state-hover data-highlighted:text-strong not-data-disabled:[&_svg]:text-muted";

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
  onSelect,
  disabled,
  ...props
}: MenuItemProps) {
  const inSheet = useContext(MenuSheetContext);
  if (inSheet) {
    const Comp = asChild ? Slot.Root : "button";
    return (
      <Dialog.Close asChild>
        <Comp
          {...(asChild ? {} : { type: "button", disabled })}
          {...(props as ComponentPropsWithRef<"button">)}
          onClick={(event) => {
            onSelect?.(event.nativeEvent);
          }}
          className={cn(
            itemClasses,
            "min-h-touch text-left hover:bg-state-hover disabled:pointer-events-none disabled:text-disabled",
            danger ? "text-danger hover:bg-danger-subtle" : plainItem,
            className,
          )}
        >
          {children}
        </Comp>
      </Dialog.Close>
    );
  }
  return (
    <Primitive.Item
      onSelect={onSelect}
      disabled={disabled}
      asChild={asChild}
      {...props}
      className={cn(
        itemClasses,
        danger ? "text-danger data-highlighted:bg-danger-subtle" : plainItem,
        className,
      )}
    >
      {asChild || !shortcut ? (
        children
      ) : (
        <>
          {children}
          <Shortcut keys={shortcut} className="ml-auto" />
        </>
      )}
    </Primitive.Item>
  );
}

export interface MenuRadioItemProps extends ComponentPropsWithRef<
  typeof Primitive.RadioItem
> {
  /** A shortcut that does the same, shown at the end. */
  shortcut?: string;
  /** Where the check sits. `end` for items that start with a picture. */
  checkAt?: "start" | "end";
}

/** One choice in a `MenuRadioGroup`: a check marks the one that is on. */
export function MenuRadioItem({
  shortcut,
  checkAt = "start",
  className,
  children,
  ...props
}: MenuRadioItemProps) {
  const check = (
    <Primitive.ItemIndicator asChild>
      <span className={checkAt === "end" ? "ml-auto flex" : "flex"}>
        <Icon
          icon={Check}
          className={checkAt === "end" ? "text-brand-text!" : undefined}
        />
      </span>
    </Primitive.ItemIndicator>
  );
  return (
    <Primitive.RadioItem
      {...props}
      className={cn(itemClasses, plainItem, className)}
    >
      {checkAt === "start" ? check : null}
      {children}
      {checkAt === "end" ? check : null}
      {shortcut ? <Shortcut keys={shortcut} className="ml-auto" /> : null}
    </Primitive.RadioItem>
  );
}

export interface MenuCheckboxItemProps extends ComponentPropsWithRef<
  typeof Primitive.CheckboxItem
> {
  /** A shortcut that does the same, shown at the end. */
  shortcut?: string;
}

/**
 * Something a menu turns on and off, such as a layer: a check marks it while
 * it is on. The menu stays open, so people can change several.
 */
export function MenuCheckboxItem({
  shortcut,
  className,
  children,
  onSelect,
  ...props
}: MenuCheckboxItemProps) {
  return (
    <Primitive.CheckboxItem
      onSelect={(event) => {
        onSelect?.(event);
        event.preventDefault();
      }}
      {...props}
      className={cn(itemClasses, plainItem, className)}
    >
      {children}
      {shortcut ? <Shortcut keys={shortcut} className="ml-auto" /> : null}
      <Primitive.ItemIndicator asChild>
        <span className="ml-auto flex">
          <Icon icon={Check} className="text-brand-text!" />
        </span>
      </Primitive.ItemIndicator>
    </Primitive.CheckboxItem>
  );
}

/** A hairline between groups. */
export function MenuSeparator({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Separator>) {
  if (useContext(MenuSheetContext))
    return (
      <hr
        {...(props as ComponentPropsWithRef<"hr">)}
        className={cn("-mx-2 my-1 border-t border-default", className)}
      />
    );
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
