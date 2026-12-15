"use client";

import { type ComponentPropsWithRef, type ReactNode, useRef } from "react";
import { HoverCard as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";

/**
 * A preview of a person or project, on hovering or focusing its link. It
 * waits a moment before it opens, and stays while the pointer moves into it.
 * It never opens on touch, where a tap follows the link.
 */
export function HoverCard({
  openDelay = 400,
  closeDelay = 200,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Root>) {
  return (
    <Primitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />
  );
}

/** A real link with a dotted underline. With `asChild`, your router's. */
export function HoverCardTrigger({
  className,
  onPointerDown,
  onPointerCancel,
  onFocus,
  onBlur,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Trigger>) {
  // A tap focuses the link too, and focus opens the card.
  const tapped = useRef(false);
  return (
    <Primitive.Trigger
      {...props}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        tapped.current = event.pointerType === "touch";
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        tapped.current = false;
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (tapped.current) event.preventDefault();
      }}
      onBlur={(event) => {
        onBlur?.(event);
        tapped.current = false;
      }}
      className={cn(
        "rounded-xs font-medium text-strong underline decoration-control decoration-dotted underline-offset-preview",
        className,
      )}
    />
  );
}

/**
 * The card: a `HoverCardHeader`, at most three facts in a small
 * `DescriptionList`, and at most two actions. Everything in it is also on the
 * page the link opens, as a keyboard can't reach inside.
 */
export function HoverCardContent({
  className,
  align = "start",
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
          "grid w-popover-width max-w-full gap-3 rounded-lg p-4",
          className,
        )}
      />
    </Primitive.Portal>
  );
}

export interface HoverCardHeaderProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children" | "title"
> {
  /** An `Avatar size="lg"`: the person, or a square with an icon. */
  avatar: ReactNode;
  name: ReactNode;
  /** One line: the role and company, the place. */
  context?: ReactNode;
  /** A status `Badge` at the end. */
  badge?: ReactNode;
}

/** Who or what it is. */
export function HoverCardHeader({
  avatar,
  name,
  context,
  badge,
  className,
  ...props
}: HoverCardHeaderProps) {
  return (
    <div className={cn("flex items-center gap-3", className)} {...props}>
      {avatar}
      <div className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-strong">{name}</span>{" "}
        {context === undefined ? null : (
          <span className="block truncate text-sm text-muted">{context}</span>
        )}
      </div>
      {badge}
    </div>
  );
}

/** One or two small buttons. */
export function HoverCardActions({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return <div className={cn("flex gap-2", className)} {...props} />;
}
