"use client";

import {
  Children,
  type ComponentPropsWithRef,
  createContext,
  useContext,
  useState,
} from "react";
import { Avatar as Primitive } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { type LucideIcon, UserRound } from "lucide-react";
import { cn } from "../../lib/cn.ts";
import { Icon } from "../Icon/Icon.tsx";
import { skeletonClasses } from "../Skeleton/Skeleton.tsx";
import { initials } from "./initials.ts";
import { avatarTint } from "./tint.ts";

type Status = "idle" | "loading" | "loaded" | "error";

/** No picture has reported its status yet. */
const notSeen = null as { src: string; status: Status } | null;

/** The avatar at each size. Initials are 40% of it, never under 11px. */
export const avatarVariants = cva(
  "relative inline-flex shrink-0 overflow-hidden font-sans",
  {
    variants: {
      size: {
        xs: "size-avatar-xs text-avatar-xs",
        sm: "size-avatar-sm text-avatar-sm",
        md: "size-avatar-md text-avatar-md",
        lg: "size-avatar-lg text-avatar-lg",
        xl: "size-avatar-xl text-avatar-xl",
        "2xl": "size-avatar-2xl text-avatar-2xl",
        "3xl": "size-avatar-3xl text-avatar-3xl",
      },
      /** A circle for a person, a rounded square for an organisation. */
      shape: { circle: "rounded-full", square: "rounded-sm" },
    },
    defaultVariants: { size: "md", shape: "circle" },
  },
);

type Variants = VariantProps<typeof avatarVariants>;
export type AvatarSize = NonNullable<Variants["size"]>;
export type AvatarShape = NonNullable<Variants["shape"]>;

/** An AvatarStack gives its avatars one size. */
const StackContext = createContext<AvatarSize | undefined>(undefined);

export interface AvatarProps extends Omit<
  ComponentPropsWithRef<typeof Primitive.Root>,
  "children" | "id"
> {
  /** The picture's URL, such as the sign-in provider's. */
  src?: string | null;
  /** The name, for the initials when there is no picture. */
  name?: string | null;
  /** A stable ID that picks the tint. Default: the name. */
  id?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Shown when there is no picture and no name. Default: a person. */
  icon?: LucideIcon;
  /** Whether the avatar shows initials: no picture, or one that failed. */
  onInitialsShown?: (shown: boolean) => void;
}

/**
 * A person or an organisation: their picture, a skeleton while it loads, and
 * with no picture their initials on one of five tints, the same for the same
 * person everywhere. It is decorative: put the name beside it or in a
 * tooltip, or on the control around it.
 */
export function Avatar({
  src,
  name,
  id,
  size,
  shape = "circle",
  icon = UserRound,
  onInitialsShown,
  className,
  ...props
}: AvatarProps) {
  const stacked = useContext(StackContext);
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
        avatarVariants({ size: size ?? stacked, shape }),
        status === "loading" && cn(skeletonClasses, "inline-flex"),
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
        <span
          className={cn(
            "flex size-full items-center justify-center",
            letters ? avatarTint(id ?? name ?? "") : "bg-muted text-muted",
          )}
        >
          {letters || (
            // 40% of the avatar, like the initials, and never under 12px.
            <Icon
              icon={icon}
              className="size-2/5 min-h-icon-xs min-w-icon-xs"
            />
          )}
        </span>
      ) : null}
      {status === "loading" ? null : (
        // Over the picture, so a pale one keeps its edge.
        <span
          className={cn(
            "pointer-events-none absolute inset-0 shadow-ring-subtle",
            shape === "circle" ? "rounded-full" : "rounded-sm",
          )}
        />
      )}
    </Primitive.Root>
  );
}

export interface AvatarStackProps extends ComponentPropsWithRef<"span"> {
  /** Names the people for screen readers: "Asha Rao, Kiran Shah and 4 more". */
  "aria-label": string;
  /** How many to show before "+N". Default 3. */
  max?: number;
  /** Default `sm`. */
  size?: AvatarSize;
}

/** Overlapping avatars for a small group, ending with "+N" for the rest. */
export function AvatarStack({
  max = 3,
  size = "sm",
  className,
  children,
  ...props
}: AvatarStackProps) {
  const all = Children.toArray(children);
  const more = all.length - max;
  return (
    <StackContext value={size}>
      <span
        role="img"
        className={cn(
          "inline-flex *:shadow-avatar-stack *:not-first:-ml-1",
          className,
        )}
        {...props}
      >
        {more > 0 ? all.slice(0, max) : all}
        {more > 0 ? (
          <span
            className={cn(
              avatarVariants({ size }),
              "items-center justify-center bg-muted text-muted tabular-nums",
            )}
          >
            +{more}
          </span>
        ) : null}
      </span>
    </StackContext>
  );
}
