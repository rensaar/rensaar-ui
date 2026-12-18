"use client";

import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Dialog as Primitive } from "radix-ui";
import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Keyboard,
  type LucideIcon,
  Maximize,
  Minimize,
  PanelTopClose,
  PanelTopOpen,
  X,
} from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useQuietFirstFocus } from "../../lib/hinted-button.tsx";
import { keyText, useKeyPlatform } from "../../lib/shortcut.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";
import type { KeyboardShortcutGroup } from "../KeyboardShortcuts/KeyboardShortcuts.tsx";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "../Menu/Menu.tsx";
import { Tooltip, TooltipProvider } from "../Tooltip/Tooltip.tsx";

/** The Viewer's words. */
export interface ViewerLabels {
  close: string;
  previous: string;
  next: string;
  shortcuts: string;
  hideHeader: string;
  showHeader: string;
  fullScreen: string;
  exitFullScreen: string;
  more: string;
  /** The toolbar's name. */
  toolbar: string;
}

const LABELS: ViewerLabels = {
  close: "Close",
  previous: "Previous",
  next: "Next",
  shortcuts: "Keyboard shortcuts",
  hideHeader: "Hide header",
  showHeader: "Show header",
  fullScreen: "Full screen",
  exitFullScreen: "Exit full screen",
  more: "More",
  toolbar: "Viewer",
};

const KEYS = {
  previous: "Page Up",
  next: "Page Down",
  shortcuts: "?",
  header: "⇧H",
  fullScreen: "⇧F",
  close: "Esc",
} as const;

/** The keys a Viewer answers to, for `KeyboardShortcuts` while one is open. */
export const VIEWER_SHORTCUTS: KeyboardShortcutGroup = {
  label: "Viewer",
  shortcuts: [
    { label: "Previous, next", keys: [KEYS.previous, KEYS.next] },
    { label: "Hide or show header", keys: KEYS.header },
    { label: "Full screen", keys: KEYS.fullScreen },
    { label: "Close", keys: KEYS.close },
  ],
};

/** Marks the history entry a Viewer adds, so it can take it away again. */
const ENTRY = "rensaarViewer";

/**
 * The Back a Viewer asked for as it closed, until the browser has done it. A
 * Viewer that opens meanwhile waits, or it would take that Back for its own.
 */
let leaving: Promise<void> = Promise.resolve();

export interface ViewerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * The Viewer's state. Pass `open` and `onOpenChange` to control it. Opening it
 * adds a browser history entry, so Back closes it.
 */
export function Viewer({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
}: ViewerProps) {
  const [own, setOwn] = useState(defaultOpen);
  const isOpen = open ?? own;
  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwn(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  const latest = useRef(setOpen);
  useEffect(() => {
    latest.current = setOpen;
  });
  const key = useId();
  useEffect(() => {
    if (!isOpen) return;
    // Later, so that React's second run of effects in development adds one
    // entry, not two.
    let cancelled = false;
    let added = false;
    let back = false;
    const onPop = () => {
      back = true;
      latest.current(false);
    };
    void leaving.then(() => {
      if (cancelled) return;
      // The app's own state stays in the entry, as routers expect.
      const state: unknown = history.state;
      history.pushState(
        { ...(typeof state === "object" ? state : {}), [ENTRY]: key },
        "",
      );
      added = true;
      window.addEventListener("popstate", onPop);
    });
    return () => {
      cancelled = true;
      window.removeEventListener("popstate", onPop);
      const state: unknown = history.state;
      const ours =
        typeof state === "object" &&
        state !== null &&
        (state as Record<string, unknown>)[ENTRY] === key;
      // Closed some other way: the entry goes, so Back leaves the page.
      if (added && !back && ours)
        leaving = new Promise((resolve) => {
          window.addEventListener(
            "popstate",
            () => {
              resolve();
            },
            { once: true },
          );
          history.back();
        });
    };
  }, [isOpen, key]);
  return (
    <Primitive.Root open={isOpen} onOpenChange={setOpen}>
      {children}
    </Primitive.Root>
  );
}

/** Opens the Viewer. Use `asChild` with a `Button`. */
export const ViewerTrigger = Primitive.Trigger;

const none = () => () => undefined;
const onFullScreenChange = (change: () => void) => {
  document.addEventListener("fullscreenchange", change);
  return () => {
    document.removeEventListener("fullscreenchange", change);
  };
};

/** Whether the browser offers full screen here. Not on an iPhone. */
const useCanFullScreen = () =>
  useSyncExternalStore(
    none,
    () => document.fullscreenEnabled,
    () => false,
  );

const useFullScreen = () =>
  useSyncExternalStore(
    onFullScreenChange,
    () => document.fullscreenElement !== null,
    () => false,
  );

/** Shown at this width (jsdom can't tell, and says yes). */
const visible = (el: HTMLElement) =>
  typeof el.checkVisibility === "function" ? el.checkVisibility() : true;

/** Whether someone is typing, where a letter is a letter. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.closest("input, textarea, select, [role=textbox]") !== null);

interface HeadButtonProps extends Omit<
  ComponentPropsWithRef<typeof Button>,
  "children" | "aria-label"
> {
  icon: LucideIcon;
  label: string;
  shortcut?: string;
  /** A word beside the icon: always, or from 600 px of the Viewer's width up. */
  text?: "always" | "wide";
  /** Its name leaves the key out: it is in the tooltip. */
  quietKey?: boolean;
}

/** A button in the head: its name, and a tooltip with its key. */
function HeadButton({
  icon,
  label,
  shortcut,
  text,
  quietKey = false,
  onFocus,
  className,
  ...props
}: HeadButtonProps) {
  const platform = useKeyPlatform();
  const quiet = useQuietFirstFocus(onFocus);
  return (
    <Tooltip
      content={
        <span className="flex items-center gap-2">
          {label}
          {shortcut ? <Shortcut keys={shortcut} /> : null}
        </span>
      }
    >
      <Button
        variant="ghost"
        size="sm"
        iconOnly={text === undefined}
        aria-label={
          shortcut && !quietKey
            ? `${label} (${keyText(shortcut, platform)})`
            : label
        }
        className={cn(
          "pointer-coarse:min-h-touch pointer-coarse:min-w-touch",
          text === "wide" &&
            "@max-tablet/viewer:aspect-square @max-tablet/viewer:px-0",
          className,
        )}
        onFocus={quiet}
        {...props}
      >
        <Icon icon={icon} />
        {text ? (
          <span className={cn(text === "wide" && "@max-tablet/viewer:hidden")}>
            {label}
          </span>
        ) : null}
      </Button>
    </Tooltip>
  );
}

export interface ViewerContentProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Content>,
  "title"
> {
  /** What is shown: the diagram's heading. */
  title: ReactNode;
  /** A status `Badge` after the title. */
  badge?: ReactNode;
  /** One line of quiet text: the version and its commit, the file, "3 of 9". */
  meta?: ReactNode;
  /** Shows Previous and Next, for the items of a set. */
  onPrevious?: () => void;
  onNext?: () => void;
  /** At the first item. Previous stays, disabled. */
  previousDisabled?: boolean;
  /** At the last item. Next stays, disabled. */
  nextDisabled?: boolean;
  /** Shows Keyboard shortcuts: open `KeyboardShortcuts` with `VIEWER_SHORTCUTS`. */
  onShortcuts?: () => void;
  /** The Viewer's words, in the app's language. */
  labels?: Partial<ViewerLabels>;
}

/**
 * One thing shown large over the whole window, such as a diagram on a
 * `Canvas`, which fills it to the edges. It is modal like a Dialog, with no
 * scrim: the page behind is inert. Escape, Close and Back close it, and focus
 * returns to what opened it. A decision or a short task goes in a Dialog.
 */
export function ViewerContent({
  title,
  badge,
  meta,
  onPrevious,
  onNext,
  previousDisabled = false,
  nextDisabled = false,
  onShortcuts,
  labels,
  className,
  children,
  onEscapeKeyDown,
  ...props
}: ViewerContentProps) {
  const titleId = useId();
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-modal animate-dialog data-[state=closed]:animate-exit motion-reduce:animate-none motion-reduce:data-[state=closed]:animate-none">
        <Primitive.Content
          aria-labelledby={titleId}
          aria-describedby={undefined}
          className={cn(
            "@container/viewer size-full bg-default font-sans text-md text-default outline-hidden",
            className,
          )}
          onEscapeKeyDown={(event) => {
            onEscapeKeyDown?.(event);
            // The first Escape in full screen is the browser's.
            if (document.fullscreenElement) event.preventDefault();
          }}
          {...props}
        >
          <Open
            titleId={titleId}
            title={title}
            badge={badge}
            meta={meta}
            onPrevious={onPrevious}
            onNext={onNext}
            previousDisabled={previousDisabled}
            nextDisabled={nextDisabled}
            onShortcuts={onShortcuts}
            words={{ ...LABELS, ...labels }}
          >
            {children}
          </Open>
        </Primitive.Content>
      </Primitive.Overlay>
    </Primitive.Portal>
  );
}

interface OpenProps extends Pick<
  ViewerContentProps,
  | "title"
  | "badge"
  | "meta"
  | "onPrevious"
  | "onNext"
  | "previousDisabled"
  | "nextDisabled"
  | "onShortcuts"
  | "children"
> {
  titleId: string;
  words: ViewerLabels;
}

/** What is there only while the Viewer is open, with its state. */
function Open({
  titleId,
  title,
  badge,
  meta,
  onPrevious,
  onNext,
  previousDisabled,
  nextDisabled,
  onShortcuts,
  words,
  children,
}: OpenProps) {
  const [hidden, setHidden] = useState(false);
  const canFullScreen = useCanFullScreen();
  const fullScreen = useFullScreen();
  const ownFullScreen = useRef(false);
  const own = useRef<HTMLDivElement>(null);
  const show = useRef<HTMLButtonElement>(null);
  const hide = useRef<HTMLButtonElement>(null);
  const more = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const fromMenu = useRef(false);

  // The page behind can't be reached: not by a click, a Tab or a search.
  useEffect(() => {
    let top: Element | null = own.current;
    while (top && top.parentElement !== document.body) top = top.parentElement;
    const made: Element[] = [];
    for (const child of document.body.children) {
      if (child === top || child.hasAttribute("inert")) continue;
      child.setAttribute("inert", "");
      made.push(child);
    }
    return () => {
      for (const child of made) child.removeAttribute("inert");
    };
  }, []);

  // Closing leaves full screen, if this Viewer turned it on.
  useEffect(() => {
    if (!fullScreen) ownFullScreen.current = false;
  }, [fullScreen]);
  useEffect(
    () => () => {
      if (ownFullScreen.current && document.fullscreenElement)
        void document.exitFullscreen().catch(() => undefined);
    },
    [],
  );

  // The focus goes where the head went, or came back.
  useEffect(() => {
    if (!moved.current) return;
    if (hidden) show.current?.focus();
    else if (hide.current && visible(hide.current)) hide.current.focus();
    else more.current?.focus();
  }, [hidden]);

  const toggleHeader = () => {
    moved.current = true;
    setHidden((h) => !h);
  };
  const toggleFullScreen = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    document.documentElement.requestFullscreen().then(
      () => {
        ownFullScreen.current = true;
      },
      () => undefined,
    );
  };
  const previous = () => {
    if (!previousDisabled) onPrevious?.();
  };
  const next = () => {
    if (!nextDisabled) onNext?.();
  };
  const paged = onPrevious !== undefined || onNext !== undefined;

  const keyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      typing(event.target)
    )
      return;
    const act =
      paged && event.key === "PageUp"
        ? previous
        : paged && event.key === "PageDown"
          ? next
          : event.shiftKey && event.code === "KeyH"
            ? toggleHeader
            : event.shiftKey && event.code === "KeyF" && canFullScreen
              ? toggleFullScreen
              : undefined;
    if (!act) return;
    event.preventDefault();
    act();
  };

  const fullScreenLabel = fullScreen ? words.exitFullScreen : words.fullScreen;

  return (
    <TooltipProvider>
      <div ref={own} className="flex size-full flex-col" onKeyDown={keyDown}>
        <header
          hidden={hidden}
          className="grid shrink-0 grid-cols-viewer-head items-center gap-x-4 gap-y-2 border-b border-default bg-surface pb-3 pt-safe px-safe @max-tablet/viewer:grid-cols-viewer-head-narrow @max-tablet/viewer:gap-x-2 @max-tablet/viewer:gap-y-1"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Primitive.Title
              id={titleId}
              className="min-w-0 truncate text-md-strong"
            >
              {title}
            </Primitive.Title>
            {badge ? <span className="flex shrink-0">{badge}</span> : null}
          </div>
          <p className="min-w-0 truncate text-sm text-muted @max-tablet/viewer:col-start-1 @max-tablet/viewer:row-start-2">
            {meta}
          </p>
          <div
            role="toolbar"
            aria-label={words.toolbar}
            className="flex shrink-0 items-center gap-1 @max-tablet/viewer:col-start-2 @max-tablet/viewer:row-start-2 @max-tablet/viewer:justify-self-end"
          >
            {paged ? (
              <>
                <HeadButton
                  icon={ChevronLeft}
                  label={words.previous}
                  shortcut={KEYS.previous}
                  aria-disabled={previousDisabled ? true : undefined}
                  onClick={previous}
                />
                <HeadButton
                  icon={ChevronRight}
                  label={words.next}
                  shortcut={KEYS.next}
                  aria-disabled={nextDisabled ? true : undefined}
                  onClick={next}
                />
              </>
            ) : null}
            {onShortcuts ? (
              <HeadButton
                icon={Keyboard}
                label={words.shortcuts}
                shortcut={KEYS.shortcuts}
                className="@max-tablet/viewer:hidden"
                onClick={onShortcuts}
              />
            ) : null}
            <HeadButton
              ref={hide}
              icon={PanelTopClose}
              label={words.hideHeader}
              shortcut={KEYS.header}
              className="@max-tablet/viewer:hidden"
              onClick={toggleHeader}
            />
            {canFullScreen ? (
              <HeadButton
                icon={fullScreen ? Minimize : Maximize}
                label={fullScreenLabel}
                shortcut={KEYS.fullScreen}
                className="@max-tablet/viewer:hidden"
                onClick={toggleFullScreen}
              />
            ) : null}
            <Menu>
              <MenuTrigger asChild>
                <Button
                  ref={more}
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label={words.more}
                  className="pointer-coarse:min-h-touch pointer-coarse:min-w-touch @tablet/viewer:hidden"
                >
                  <Icon icon={Ellipsis} />
                </Button>
              </MenuTrigger>
              <MenuContent
                align="end"
                onCloseAutoFocus={(event) => {
                  // Hiding the head from here: the focus goes to Show
                  // header, not back to More, which went with the head.
                  if (!fromMenu.current) return;
                  fromMenu.current = false;
                  event.preventDefault();
                  show.current?.focus();
                }}
              >
                {onShortcuts ? (
                  <MenuItem onSelect={onShortcuts}>
                    <Icon icon={Keyboard} />
                    {words.shortcuts}
                  </MenuItem>
                ) : null}
                <MenuItem
                  onSelect={() => {
                    fromMenu.current = true;
                    toggleHeader();
                  }}
                >
                  <Icon icon={PanelTopClose} />
                  {words.hideHeader}
                </MenuItem>
                {canFullScreen ? (
                  <MenuItem onSelect={toggleFullScreen}>
                    <Icon icon={fullScreen ? Minimize : Maximize} />
                    {fullScreenLabel}
                  </MenuItem>
                ) : null}
              </MenuContent>
            </Menu>
          </div>
          <div className="flex shrink-0 justify-self-end border-l border-default pl-2 @max-tablet/viewer:col-start-2 @max-tablet/viewer:row-start-1 @max-tablet/viewer:border-l-0 @max-tablet/viewer:pl-0">
            <Primitive.Close asChild>
              <HeadButton
                icon={X}
                label={words.close}
                shortcut={KEYS.close}
                quietKey
                text="wide"
              />
            </Primitive.Close>
          </div>
        </header>
        <div className="relative grid min-h-0 flex-1 overflow-hidden canvas-insets-safe">
          {children}
          {hidden ? (
            <div className="absolute top-safe right-safe z-sticky rounded-md glass-chrome">
              <HeadButton
                ref={show}
                icon={PanelTopOpen}
                label={words.showHeader}
                shortcut={KEYS.header}
                text="always"
                onClick={toggleHeader}
              />
            </div>
          ) : null}
        </div>
      </div>
    </TooltipProvider>
  );
}
