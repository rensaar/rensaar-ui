import type { ComponentPropsWithRef } from "react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { BlueprintCorners } from "../Blueprint/Blueprint.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/** The dialog's state. Pass `open` and `onOpenChange` to control it. */
export const Dialog = Primitive.Root;
/** Opens the dialog. Use `asChild` with a `Button`. */
export const DialogTrigger = Primitive.Trigger;
/** Closes the dialog. Use `asChild` with a `Button`. */
export const DialogClose = Primitive.Close;

export type DialogContentProps = ComponentPropsWithRef<
  typeof Primitive.Content
>;

/**
 * `.dialog-backdrop` + `.dialog`: a modal at the top elevation, framed as a
 * blueprint object, over `color-scrim`. It traps focus, closes on Escape and
 * returns focus to its trigger. On mobile it sits at the bottom of the screen.
 */
export function DialogContent({
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 grid items-end overflow-y-auto bg-scrim p-3 tablet:place-items-center tablet:p-4">
        <Primitive.Content
          className={cn(
            "relative flex w-full flex-col gap-3 border border-divider bg-bg p-4 text-ink shadow-lg tablet:max-w-dialog-width",
            className,
          )}
          {...props}
        >
          {children}
          <BlueprintCorners />
        </Primitive.Content>
      </Primitive.Overlay>
    </Primitive.Portal>
  );
}

/** `.dialog-title`: names the dialog. Barlow Condensed 20px. */
export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      className={cn(
        "font-heading text-heading-4 font-semibold text-ink",
        className,
      )}
      {...props}
    />
  );
}

/** `.dialog-body`: what the dialog is about, read out when it opens. */
export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      className={cn("font-body text-input-text text-ink/85", className)}
      {...props}
    />
  );
}

/**
 * `.dialog-actions`: buttons at the end, the main action last. On mobile
 * they stack full width with the main action on top.
 */
export function DialogActions({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "mt-2 flex flex-col-reverse gap-2 *:w-full tablet:flex-row tablet:justify-end tablet:*:w-auto",
        className,
      )}
      {...props}
    />
  );
}
