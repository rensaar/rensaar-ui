"use client";

import {
  type ComponentPropsWithRef,
  createContext,
  type MouseEvent,
  useContext,
} from "react";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  type ButtonSize,
  type ButtonVariant,
  buttonVariants,
} from "./button-variants.ts";

const GroupContext = createContext<{ size: ButtonSize } | null>(null);

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /** What the action is for. Keep one `primary` per view. Default `secondary`. */
  variant?: ButtonVariant;
  /** `sm` in toolbars and tables, `md` on screens, `lg` for auth, `xl` and `2xl` for marketing. */
  size?: ButtonSize;
  /** A square button holding one icon. Give it an `aria-label`. */
  iconOnly?: boolean;
  /** Fill the width of the container. */
  block?: boolean;
  /** Show a spinner and ignore clicks. The width, name and focus stay. Not with `asChild`. */
  loading?: boolean;
  /**
   * Render your own element, usually a link: `<Button asChild><a href="/x">Go</a></Button>`.
   * Use `aria-disabled` on a disabled link.
   */
  asChild?: boolean;
}

/** An action. Start its label with a verb, in sentence case: "Export layout". */
export function Button({
  variant,
  size,
  iconOnly,
  block,
  loading = false,
  asChild = false,
  className,
  children,
  type,
  onClick,
  ...props
}: ButtonProps) {
  const group = useContext(GroupContext);
  const classes = cn(
    buttonVariants({
      variant,
      size: size ?? group?.size,
      iconOnly,
      block,
      grouped: group !== null,
    }),
    className,
  );
  if (asChild)
    return (
      <Slot.Root className={classes} onClick={onClick} {...props}>
        {children}
      </Slot.Root>
    );
  const ignoreClick = (e: MouseEvent) => {
    e.preventDefault();
  };
  return (
    <button
      type={type ?? "button"}
      aria-busy={loading || undefined}
      className={cn(classes, loading && "pointer-events-none")}
      onClick={loading ? ignoreClick : onClick}
      {...props}
    >
      {loading ? (
        <>
          <span className="inline-flex items-center justify-center gap-button-gap opacity-0">
            {children}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center"
          >
            <span className="size-icon-sm animate-spinner spinner-ring motion-reduce:animation-reduced" />
          </span>
        </>
      ) : (
        children
      )}
    </button>
  );
}

export interface ButtonGroupProps extends ComponentPropsWithRef<"div"> {
  /** What the group is for, for screen readers. */
  "aria-label": string;
  /** The size of every button in it. Default `md`. */
  size?: ButtonSize;
}

/**
 * Related buttons drawn as one object. Mark the chosen ones with
 * `aria-pressed`. To switch between views, use a SegmentedControl.
 */
export function ButtonGroup({
  size = "md",
  className,
  ...props
}: ButtonGroupProps) {
  return (
    <GroupContext value={{ size }}>
      <div
        role="group"
        className={cn(
          "inline-flex rounded-sm bg-surface-raised shadow-button-secondary",
          className,
        )}
        {...props}
      />
    </GroupContext>
  );
}
