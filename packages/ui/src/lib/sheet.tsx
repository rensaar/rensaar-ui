import type { ComponentPropsWithRef, ReactNode } from "react";
import { X } from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "./cn.ts";
import { scrimClasses } from "./floating.ts";
import { HintedButton } from "./hinted-button.tsx";

// No "use client" here: these wrap Radix parts, which carry their own.

export interface SheetContentProps extends ComponentPropsWithRef<
  typeof Primitive.Content
> {
  /** Fill the screen, rather than rise from the bottom as far as needed. */
  full?: boolean;
}

/**
 * What a popover or a menu becomes where there is no room for one: a sheet
 * from the bottom of the screen. Name it with a `SheetHeader`.
 */
export function SheetContent({
  full = false,
  className,
  children,
  ...props
}: SheetContentProps) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay
        className={cn(scrimClasses, "flex items-end overflow-hidden")}
      >
        <Primitive.Content
          aria-describedby={undefined}
          {...props}
          className={cn(
            "flex w-full flex-col overflow-hidden bg-surface-overlay font-sans text-md text-default shadow-xl outline-hidden",
            "animate-sheet data-[state=closed]:animate-exit motion-reduce:animate-fade",
            full ? "h-full" : "max-h-5/6 rounded-t-lg",
            className,
          )}
        >
          {full ? null : (
            <span
              aria-hidden="true"
              className="mx-auto mt-2 h-1 w-control-md shrink-0 rounded-full bg-rule-strong"
            />
          )}
          {children}
        </Primitive.Content>
      </Primitive.Overlay>
    </Primitive.Portal>
  );
}

/** The sheet's name, and what goes beside it: one quiet action, or Close. */
export function SheetHeader({
  title,
  closeLabel,
  children,
}: {
  title: ReactNode;
  /** Shows a close button. */
  closeLabel?: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 px-4 pt-2 pb-3">
      <Primitive.Title className="min-w-0 flex-1 truncate text-lg font-semibold text-strong">
        {title}
      </Primitive.Title>
      {children}
      {closeLabel ? (
        <Primitive.Close asChild>
          <HintedButton icon={X} label={closeLabel} />
        </Primitive.Close>
      ) : null}
    </div>
  );
}

/** The sheet's buttons, always in view. */
export function SheetFooter({
  className,
  ...props
}: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        "flex gap-2 border-t border-default px-4 pt-3 pb-safe",
        className,
      )}
      {...props}
    />
  );
}
