"use client";

import {
  type ComponentPropsWithRef,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { CloudOff, WifiOff } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { useRetry } from "../../lib/use-retry.ts";
import { statusStyles } from "../Alert/status.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Toast } from "../Toast/Toast.tsx";

export interface ConnectionBannerProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /** Whether the connection is gone: `!useOnline()`, or a request that failed. */
  offline: boolean;
  /**
   * Checks the connection and saves what is waiting. It is called after 2, 4
   * and 8 seconds, then every 30, and by the button.
   */
  onRetry: () => unknown;
  /** What still works and what doesn't: "You can keep looking, but changes won't save." */
  children: ReactNode;
  /** How many changes failed to save. The banner turns red and stays until it is 0. */
  unsaved?: number;
  /** Default "You're offline". */
  title?: ReactNode;
  /** Default "<count> changes aren't saved". */
  unsavedTitle?: (count: number) => ReactNode;
  /** In place of `children` while changes are unsaved. */
  unsavedText?: ReactNode;
  /** Default "Retry now". */
  retryLabel?: string;
  /** The button while changes are unsaved. Default "Try again". */
  saveLabel?: string;
  /** Default "Retrying in <seconds> s". */
  countdownLabel?: (seconds: number) => string;
  /**
   * The toast when it is over. Default "Back online". Add "Your changes are
   * saved." only if the app kept them.
   */
  backLabel?: string;
}

/** A shorter gap than this shows nothing. */
const DELAY = 2000;

/**
 * Says that the connection is gone while the app is open. Put it directly
 * under the top bar, where it pushes the page down, inside a `ToastProvider`.
 * If the app never loaded, use `OfflinePage`.
 */
export function ConnectionBanner({
  offline,
  unsaved = 0,
  backLabel = "Back online",
  ...props
}: ConnectionBannerProps) {
  const [late, setLate] = useState(false);
  const [back, setBack] = useState(false);
  useEffect(() => {
    if (!offline) return;
    const timer = setTimeout(() => {
      setLate(true);
    }, DELAY);
    return () => {
      clearTimeout(timer);
      setLate(false);
    };
  }, [offline]);
  const shown = unsaved > 0 || (offline && late);
  const [before, setBefore] = useState(shown);
  // A save can fail with the connection up: then nothing is "back".
  const [dropped, setDropped] = useState(offline);
  if (offline && !dropped) setDropped(true);
  if (shown !== before) {
    setBefore(shown);
    setBack(!shown && dropped);
    if (!shown) setDropped(offline);
  }
  return (
    <>
      {/* Always on the page, so that what appears in it is read out. */}
      <div
        key={unsaved > 0 ? "unsaved" : "offline"}
        role={unsaved > 0 ? "alert" : "status"}
      >
        {shown ? <Bar unsaved={unsaved} {...props} /> : null}
      </div>
      <Toast inverse open={back} onOpenChange={setBack}>
        {backLabel}
      </Toast>
    </>
  );
}

function Bar({
  onRetry,
  unsaved,
  title = "You're offline",
  unsavedTitle = (count) =>
    count === 1
      ? "1 change isn't saved"
      : `${String(count)} changes aren't saved`,
  unsavedText = "We couldn't save while you were offline. Keep this tab open; we'll try again when you're back.",
  retryLabel = "Retry now",
  saveLabel = "Try again",
  countdownLabel = (seconds) => `Retrying in ${String(seconds)} s`,
  className,
  children,
  ...props
}: Omit<ConnectionBannerProps, "offline" | "backLabel" | "unsaved"> & {
  unsaved: number;
}) {
  const { seconds, retry } = useRetry(onRetry);
  const failed = unsaved > 0;
  const s = statusStyles[failed ? "danger" : "warning"];
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-md border px-4 py-3 font-sans text-md text-default",
        s.surface,
        className,
      )}
      {...props}
    >
      <Icon
        icon={failed ? CloudOff : WifiOff}
        className={cn("shrink-0", s.ink)}
      />
      <div className="flex min-w-0 flex-1 basis-2/3 flex-col gap-0.5 tablet:basis-1/2">
        <p className="font-semibold text-strong">
          {failed ? unsavedTitle(unsaved) : title}
        </p>
        <p>{failed ? unsavedText : children}</p>
      </div>
      {failed ? null : (
        // Not read out: it changes every second.
        <span
          aria-hidden="true"
          className="hidden text-sm text-muted tabular-nums tablet:inline"
        >
          {countdownLabel(seconds)}
        </span>
      )}
      <Button size="sm" onClick={() => void retry()}>
        {failed ? saveLabel : retryLabel}
      </Button>
    </div>
  );
}
