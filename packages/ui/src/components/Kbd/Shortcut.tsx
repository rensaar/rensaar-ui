"use client";

import { type ComponentPropsWithRef, Fragment } from "react";
import { cn } from "../../lib/cn.ts";
import {
  type KeyPlatform,
  keyCaps,
  useKeyPlatform,
} from "../../lib/shortcut.ts";
import { Kbd } from "./Kbd.tsx";

export interface ShortcutProps extends Omit<
  ComponentPropsWithRef<"span">,
  "children"
> {
  /**
   * The keys as a Mac prints them: "⌘K", "⇧⌘Z", "Esc". A space means one after
   * the other: "G S". "Page Up" and "Page Down" are one key each.
   */
  keys: string;
  /** Default: the person's own. */
  platform?: KeyPlatform;
  /** Classes for each cap. */
  capClassName?: string;
}

/**
 * A shortcut, one cap for each key, as the person's own keyboard prints them:
 * ⌘ K on a Mac, Ctrl K on Windows and Linux.
 */
export function Shortcut({
  keys,
  platform: given,
  capClassName,
  className,
  ...props
}: ShortcutProps) {
  const own = useKeyPlatform();
  return (
    <span
      className={cn("inline-flex shrink-0 items-center gap-0.5", className)}
      {...props}
    >
      {keyCaps(keys, given ?? own).map((step, i) => (
        <Fragment key={String(i)}>
          {i > 0 ? <span className="sr-only"> then </span> : null}
          {step.map((key) => (
            <Fragment key={key}>
              {" "}
              <Kbd className={capClassName}>{key}</Kbd>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  );
}
