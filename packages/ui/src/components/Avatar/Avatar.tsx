"use client";

import { useState, type ComponentPropsWithRef } from "react";
import { Avatar as Primitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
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
  /**
   * `sm` 24px for dense rows, `md` (the default) 36px like an icon button,
   * `lg` 48px for a person's card, `xl` 64px for a profile page: the
   * `avatar-size-*` tokens. The initials grow with the circle, 0.42 of it
   * (`avatar-text-*`), with `sm` held at the caption size.
   */
  size?: AvatarSize;
}

/** The circle at each size, with the initials' size to match (design system 1.14). */
export const avatarVariants = cva(
  "relative inline-flex shrink-0 overflow-hidden rounded-full",
  {
    variants: {
      size: {
        sm: "size-avatar-size-sm text-avatar-sm",
        md: "size-avatar-size-md text-avatar-md",
        lg: "size-avatar-size-lg text-avatar-lg",
        xl: "size-avatar-size-xl text-avatar-xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarSize = NonNullable<
  VariantProps<typeof avatarVariants>["size"]
>;

/** The round skeleton an avatar shows while its picture or its person loads. */
export const avatarSkeleton =
  "animate-skeleton bg-neutral-200 motion-reduce:animate-none";

/**
 * A person as a circle: their picture once it loads, inside a `divider`
 * hairline that keeps a pale photo's edge; a round skeleton while it loads;
 * and with no picture, or one that fails, their initials in Barlow Condensed
 * 600, or a person icon when there is no name either. Initials and icon sit
 * on a solid steel fill, `color-bg` on `accent-700` (the primary button's
 * pressed pair): dark with light text in light, reversed in dark.
 *
 * Round by design: the avatar is the one circle besides the sun mark
 * (design system 1.14). It is decorative: the control around it names the
 * person.
 */
export function Avatar({
  src,
  name,
  size,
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
        avatarVariants({ size }),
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
        <span className="flex size-full items-center justify-center bg-accent-700 font-heading font-semibold tracking-normal text-bg">
          {/* The icon is 1em, scaled to 1.25 like bundle.css's .avatar > svg:
              a step larger than the initials, so it reads at sm. */}
          {letters || <Icon icon={UserRound} className="scale-125" />}
        </span>
      ) : null}
      {status === "loaded" ? (
        <span className="pointer-events-none absolute inset-0 rounded-full border border-divider" />
      ) : null}
    </Primitive.Root>
  );
}
