import type { ComponentPropsWithRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Dialog as Primitive } from "radix-ui";
import { type LucideIcon, X } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { scrimClasses } from "../../lib/floating.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

/** The dialog's state. Pass `open` and `onOpenChange` to control it. */
export const Dialog = Primitive.Root;
/** Opens the dialog. Use `asChild` with a `Button`. */
export const DialogTrigger = Primitive.Trigger;
/** Closes the dialog. Use `asChild` with a `Button`. */
export const DialogClose = Primitive.Close;

const dialogVariants = cva(
  [
    "group/dialog relative flex w-full flex-col rounded-t-lg border border-default bg-surface-overlay font-sans text-md text-default shadow-xl outline-hidden",
    "animate-sheet data-[state=closed]:animate-exit motion-reduce:animate-fade",
    "tablet:rounded-lg tablet:animate-dialog tablet:motion-reduce:animate-fade",
  ],
  {
    variants: {
      size: {
        /** A question: delete this? */
        sm: "tablet:max-w-dialog-width-sm",
        md: "tablet:max-w-dialog-width-md",
        /** A short form with two columns, or a preview. */
        lg: "tablet:max-w-dialog-width-lg",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface DialogContentProps
  extends
    ComponentPropsWithRef<typeof Primitive.Content>,
    VariantProps<typeof dialogVariants> {}

/**
 * A modal for a decision or a short task. It traps focus, closes on Escape
 * and on the scrim, and returns focus to its trigger. On a phone it rises
 * from the bottom as a sheet. A longer task goes in a `Drawer` or on its own
 * page.
 */
export function DialogContent({
  size,
  className,
  children,
  ...props
}: DialogContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn(
          scrimClasses,
          "grid items-end overflow-y-auto pt-6 tablet:place-items-center tablet:p-6",
        )}
      >
        <Primitive.Content
          className={cn(dialogVariants({ size }), className)}
          {...props}
        >
          <span
            aria-hidden="true"
            className="mx-auto mt-2 h-1 w-control-md shrink-0 rounded-full bg-rule-strong tablet:hidden"
          />
          {children}
        </Primitive.Content>
      </Primitive.Overlay>
    </Primitive.Portal>
  );
}

export interface DialogHeaderProps extends ComponentPropsWithRef<"div"> {
  /** An icon in a red circle, for a destructive confirmation. */
  dangerIcon?: LucideIcon;
  /** The close button's name. Default "Close". */
  closeLabel?: string;
}

/** The title, and a button that closes the dialog. */
export function DialogHeader({
  dangerIcon,
  closeLabel = "Close",
  className,
  children,
  ...props
}: DialogHeaderProps) {
  return (
    <div
      className={cn("flex items-start gap-3 pt-5 pr-5 pl-6", className)}
      {...props}
    >
      {dangerIcon ? (
        <span
          data-dialog-icon=""
          className="flex size-dialog-icon shrink-0 items-center justify-center rounded-full bg-danger-subtle text-danger inset-ring inset-ring-danger-border"
        >
          <Icon icon={dangerIcon} />
        </span>
      ) : null}
      <div className="min-w-0 flex-1 pt-0.5">{children}</div>
      <Primitive.Close asChild>
        <Button variant="ghost" size="sm" iconOnly aria-label={closeLabel}>
          <Icon icon={X} />
        </Button>
      </Primitive.Close>
    </div>
  );
}

/** Names the dialog: the question or the task, "Delete Pavagada Phase 2?". */
export function DialogTitle({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Title>) {
  return (
    <Primitive.Title
      className={cn(
        "text-xl font-semibold tracking-tight text-strong",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The content between the header and the actions. Under a header with a
 * `dangerIcon` it lines up with the title.
 */
export function DialogBody({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 px-6 pt-2 pb-5 group-has-data-dialog-icon/dialog:ml-12",
        className,
      )}
      {...props}
    />
  );
}

/** What the dialog is about, read out when it opens. */
export function DialogDescription({
  className,
  ...props
}: ComponentPropsWithRef<typeof Primitive.Description>) {
  return (
    <Primitive.Description
      className={cn("text-md text-muted", className)}
      {...props}
    />
  );
}

/**
 * The buttons: Cancel, then the action, which repeats the title's verb. On a
 * phone they stack full width with the action on top.
 */
export function DialogActions({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-default bg-subtle px-6 pt-4 pb-safe *:w-full tablet:flex-row tablet:justify-end tablet:rounded-b-lg-inner tablet:pb-4 tablet:*:w-auto",
        className,
      )}
      {...props}
    />
  );
}
