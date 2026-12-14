"use client";

import { useState, type ReactNode } from "react";
import { DropdownMenu as Primitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { Avatar, avatarSkeleton } from "../Avatar/Avatar.tsx";
import { initials } from "../Avatar/initials.ts";
import { Button } from "../Button/Button.tsx";
import {
  Menu,
  MenuContent,
  MenuSeparator,
  MenuTrigger,
} from "../Menu/Menu.tsx";

export interface AccountMenuProps {
  /**
   * The trigger's accessible name, such as "Account: Asha Rao". While the
   * avatar shows initials, the name starts with them ("AR, Account: Asha
   * Rao"), so a person using voice control can say what they see (WCAG 2.5.3).
   */
  label: string;
  /** The person's name: the menu's first line and the avatar's initials. */
  name?: string | null;
  /** A second line under the name, usually the email address. */
  detail?: string | null;
  /** The person's picture, such as the sign-in provider's image URL. */
  src?: string | null;
  /**
   * While the app does not know the person yet: a round skeleton in the
   * button's place, at its size, so the header does not move.
   */
  loading?: boolean;
  /** Read out for the skeleton while `loading`, such as "Loading account". */
  loadingLabel?: string;
  /** The menu's items: `MenuItem`s, a link through `asChild`, separators. */
  children: ReactNode;
  className?: string;
}

/**
 * The account control for the App shell's `account` slot: the person's
 * `Avatar` as the trigger of a `Menu`, aligned to its end. The menu opens
 * with the person's name and detail, then a hairline, then the app's items.
 * The library knows nothing of the sign-in provider: the app passes the
 * person and the items, and wires each item's action.
 */
export function AccountMenu({
  label,
  name,
  detail,
  src,
  loading = false,
  loadingLabel,
  children,
  className,
}: AccountMenuProps) {
  // Initials show until a picture loads; with a picture, from when it fails.
  const [failed, setFailed] = useState(false);
  const letters = initials(name);
  const showsInitials = (!src || failed) && letters !== "";
  const buttonLabel = showsInitials ? `${letters}, ${label}` : label;
  if (loading)
    return (
      // The button's box (36px, 44px on touch), holding the avatar's circle.
      <span
        role="status"
        aria-label={loadingLabel}
        className={cn(
          "inline-flex size-min shrink-0 items-center justify-center pointer-coarse:size-touch",
          className,
        )}
      >
        <span className={cn("size-min rounded-full", avatarSkeleton)} />
      </span>
    );
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={buttonLabel}
          // No border: the 36px avatar fills the 36px button; on touch the
          // button grows to 44px around it.
          className={cn("border-0", className)}
        >
          <Avatar src={src} name={name} onInitialsShown={setFailed} />
        </Button>
      </MenuTrigger>
      {/* Named by the label, not the trigger: the initials belong to the button. */}
      <MenuContent aria-label={label} aria-labelledby={undefined}>
        {name || detail ? (
          <>
            <Primitive.Label className="grid px-3 py-2">
              {name ? (
                <span className="font-body text-input-text text-ink">
                  {name}
                </span>
              ) : null}
              {detail ? (
                <span className="font-body text-hint text-muted wrap-anywhere">
                  {detail}
                </span>
              ) : null}
            </Primitive.Label>
            <MenuSeparator />
          </>
        ) : null}
        {children}
      </MenuContent>
    </Menu>
  );
}
