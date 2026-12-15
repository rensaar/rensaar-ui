"use client";

import type { ComponentPropsWithRef, ReactNode } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { useRetry } from "../../lib/use-retry.ts";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { SystemPage } from "./SystemPage.tsx";

export interface OfflinePageProps extends Omit<
  ComponentPropsWithRef<"div">,
  "title"
> {
  /**
   * Tries to start the app, and reloads the page when it can. It is called
   * after 2, 4 and 8 seconds, then every 30, and by the button.
   */
  onRetry: () => unknown;
  /** What needs the connection, and what will happen. */
  children: ReactNode;
  /** Default "Offline". */
  code?: ReactNode;
  /** Default "You're offline". */
  title?: ReactNode;
  /** Default "Try again". */
  retryLabel?: string;
  /** Default "Trying again in <seconds> s". */
  countdownLabel?: (seconds: number) => string;
  /** Default "Trying again". */
  tryingLabel?: string;
}

/**
 * For when the app can't start without a connection. Once it is open, use
 * `ConnectionBanner`.
 */
export function OfflinePage({
  onRetry,
  code = "Offline",
  title = "You're offline",
  retryLabel = "Try again",
  countdownLabel = (seconds) => `Trying again in ${String(seconds)} s`,
  tryingLabel = "Trying again",
  ...props
}: OfflinePageProps) {
  const { seconds, wait, trying, retry } = useRetry(onRetry);
  return (
    <SystemPage
      icon={WifiOff}
      code={code}
      title={title}
      actions={
        <Button variant="primary" onClick={() => void retry()}>
          <Icon icon={RefreshCw} />
          {retryLabel}
        </Button>
      }
      meta={
        <p role="status">
          {/* Read out once for each try, not every second. */}
          <span className="sr-only">
            {trying ? tryingLabel : countdownLabel(wait)}
          </span>
          <span aria-hidden="true" className="tabular-nums">
            {trying ? tryingLabel : countdownLabel(seconds)}
          </span>
        </p>
      }
      {...props}
    />
  );
}
