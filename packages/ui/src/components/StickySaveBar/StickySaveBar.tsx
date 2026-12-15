"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useRef,
} from "react";
import { CircleAlert, Info } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useMergedRefs } from "../../lib/refs.ts";
import { Button } from "../Button/Button.tsx";
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../Dialog/Dialog.tsx";
import { Icon } from "../Icon/Icon.tsx";

export interface StickySaveBarProps extends Omit<
  ComponentPropsWithRef<"div">,
  "children"
> {
  /** The names of what has changed, in page order. The bar shows while there are any. */
  changes: string[];
  onSave: () => void;
  onDiscard: () => void;
  /** It is being saved: the button shows a spinner and the bar stays. */
  saving?: boolean;
  /** Why it wasn't saved, in place of the message. The field at fault says what to fix. */
  error?: ReactNode;
  /** Default "You have <count> unsaved changes". */
  message?: (count: number) => string;
  /** Names the region. Default "Unsaved changes". */
  label?: string;
  saveLabel?: string;
  discardLabel?: string;
}

const unsaved = (count: number) =>
  count === 1
    ? "You have 1 unsaved change"
    : `You have ${String(count)} unsaved changes`;

/**
 * The bar at the bottom of a settings page that has unsaved changes. Put it
 * last in the scrolling area. ⌘S or Ctrl S saves, and closing the tab asks
 * first; for links inside your app, use a `LeavePageDialog`.
 */
export function StickySaveBar({
  changes,
  onSave,
  onDiscard,
  saving = false,
  error,
  message = unsaved,
  label = "Unsaved changes",
  saveLabel = "Save changes",
  discardLabel = "Discard",
  className,
  ref,
  onFocus,
  onBlur,
  ...props
}: StickySaveBarProps) {
  const count = changes.length;
  const shown = count > 0;
  const save = useRef<() => void>(undefined);
  const bar = useRef<HTMLDivElement>(null);
  const mergedRef = useMergedRefs(bar, ref);
  // Where the focus goes back to when the bar leaves with it.
  const back = useRef<HTMLElement>(undefined);
  useEffect(() => {
    if (shown) return;
    if (document.activeElement === document.body) back.current?.focus();
    back.current = undefined;
  }, [shown]);
  useEffect(() => {
    save.current = saving ? undefined : onSave;
  });
  useEffect(() => {
    if (!shown) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey !== event.ctrlKey;
      if (!mod || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() !== "s") return;
      // Never the browser's own "save page".
      event.preventDefault();
      // A dialog over the page hides the page, and this with it.
      if (!bar.current?.closest('[aria-hidden="true"]')) save.current?.();
    };
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [shown]);

  const text = message(count);
  return (
    <>
      {/* Here before the bar is, so that its first words are read out. */}
      <span role="status" className="sr-only">
        {shown && !error ? text : null}
      </span>
      {shown ? (
        <div
          ref={mergedRef}
          onFocus={(event) => {
            onFocus?.(event);
            const from = event.relatedTarget;
            if (
              from instanceof HTMLElement &&
              !event.currentTarget.contains(from)
            )
              back.current = from;
          }}
          onBlur={(event) => {
            onBlur?.(event);
            const to = event.relatedTarget;
            if (to && !event.currentTarget.contains(to))
              back.current = undefined;
          }}
          className={cn(
            "pointer-events-none @container sticky bottom-0 z-sticky font-sans",
            className,
          )}
          {...props}
        >
          <div className="@tablet:px-4 @tablet:pb-4">
            <section
              aria-label={label}
              className={cn(
                "pointer-events-auto mx-auto flex flex-wrap items-center gap-3 rounded-t-lg bg-surface-inverse px-4 pt-3 pb-safe text-md text-on-inverse shadow-xl *:focus-on-inverse",
                "@tablet:max-w-save-bar-width @tablet:flex-nowrap @tablet:rounded-lg @tablet:py-2 @tablet:pr-2",
                "animate-toast motion-reduce:animate-fade",
              )}
            >
              <div className="flex min-w-0 basis-full items-center gap-3 @tablet:flex-1 @tablet:basis-0">
                <Icon
                  icon={error ? CircleAlert : Info}
                  className="shrink-0 text-on-inverse-muted"
                />
                {error ? (
                  <p role="alert" className="min-w-0 flex-1">
                    {error}
                  </p>
                ) : (
                  <p className="line-clamp-2 min-w-0 flex-1">
                    {text}{" "}
                    <span className="text-on-inverse-muted">
                      · {changes.join(", ")}
                    </span>
                  </p>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={onDiscard}
                className="flex-1 basis-0 text-on-inverse hover:bg-inverse-hover disabled:text-on-inverse-muted @tablet:flex-none @tablet:basis-auto"
              >
                {discardLabel}
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={saving}
                onClick={onSave}
                className="flex-1 basis-0 @tablet:flex-none @tablet:basis-auto"
              >
                {saveLabel}
              </Button>
            </section>
          </div>
        </div>
      ) : null}
    </>
  );
}

export interface LeavePageDialogProps {
  /** Open it when someone follows a link while changes are unsaved. */
  open: boolean;
  /** How many changes would be lost. */
  count: number;
  /** Drop the changes and go. */
  onDiscard: () => void;
  /** Stay on the page. */
  onKeep: () => void;
  /** Default "Discard <count> unsaved changes?". */
  title?: (count: number) => string;
  /** Default "They will be lost if you leave this page.". */
  description?: ReactNode;
  discardLabel?: string;
  keepLabel?: string;
}

/** Asks before leaving a page with unsaved changes: "Discard 3 unsaved changes?" */
export function LeavePageDialog({
  open,
  count,
  onDiscard,
  onKeep,
  title = (n) =>
    n === 1
      ? "Discard 1 unsaved change?"
      : `Discard ${String(n)} unsaved changes?`,
  description = "They will be lost if you leave this page.",
  discardLabel = "Discard",
  keepLabel = "Keep editing",
}: LeavePageDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onKeep();
      }}
    >
      <DialogContent role="alertdialog" size="sm">
        <DialogHeader>
          <DialogTitle>{title(count)}</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>{description}</DialogDescription>
        </DialogBody>
        <DialogActions>
          <Button onClick={onKeep}>{keepLabel}</Button>
          <Button variant="danger" onClick={onDiscard}>
            {discardLabel}
          </Button>
        </DialogActions>
      </DialogContent>
    </Dialog>
  );
}
