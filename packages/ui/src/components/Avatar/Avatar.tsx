"use client";

import { useState, type ComponentPropsWithRef } from "react";
import { Avatar as Primitive } from "radix-ui";
import { UserRound } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { initials } from "./initials.ts";

type Status = "idle" | "loading" | "loaded" | "error";

/** No picture has reported its status yet. */
const notSeen = null as { src: string; status: Status } | null;

export interface AvatarProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Root>,
  "children"
> {
  /** The person's picture, such as the sign-in provider's image URL. */
  src?: string | null;
  /** The person's name, for the initials when there is no picture. */
  name?: string | null;
  /** Whether the avatar shows initials: no picture, or one that failed. */
  onInitialsShown?: (shown: boolean) => void;
}

/** A circle the size of an icon button: 36px, 44px on a coarse pointer. */
export const avatarBox =
  "relative inline-flex size-min shrink-0 overflow-hidden rounded-full pointer-coarse:size-touch";

/** The round skeleton an avatar shows while its picture or its person loads. */
export const avatarSkeleton =
  "animate-skeleton bg-neutral-200 motion-reduce:animate-none";

/**
 * The signed-in person as a circle the size of an icon button: their
 * picture once it loads; a round skeleton while it loads; and with no
 * picture, or one that fails, their initials in Barlow Condensed 600,
 * `accent-800` on `accent-100` (the accent tag's pair), or a person icon
 * when there is no name either. Picture and initials sit inside a `divider`
 * hairline.
 *
 * Round by exception: the brand keeps round for the sun mark, and the
 * avatar is the one other circle (an extension, docs/EXTENSIONS.md). It is
 * decorative: the control around it names the person.
 */
export function Avatar({
  src,
  name,
  onInitialsShown,
  className,
  ...props
}: AvatarProps) {
  // The status belongs to 1 picture: a new src starts loading again.
  const [seen, setSeen] = useState(notSeen);
  const status: Status = !src
    ? "error"
    : seen?.src === src
      ? seen.status
      : "loading";
  const letters = initials(name);
  return (
    <Primitive.Root
      aria-hidden
      data-status={status}
      {...props}
      className={cn(
        avatarBox,
        status === "loading" && avatarSkeleton,
        className,
      )}
    >
      {src ? (
        <Primitive.Image
          src={src}
          alt=""
          className="size-full object-cover"
          onLoadingStatusChange={(next) => {
            setSeen({ src, status: next });
            onInitialsShown?.(next === "error");
          }}
        />
      ) : null}
      {status === "error" ? (
        <span className="flex size-full items-center justify-center bg-accent-100 font-heading text-heading-6 font-semibold tracking-normal text-accent-800">
          {letters || <Icon icon={UserRound} size="iconButton" />}
        </span>
      ) : null}
      {status === "loading" ? null : (
        // A hairline keeps the circle's edge on the ground: a pale photo's,
        // and the pale tint behind initials.
        <span className="pointer-events-none absolute inset-0 rounded-full border border-divider" />
      )}
    </Primitive.Root>
  );
}
