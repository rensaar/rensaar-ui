"use client";

import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";
import { Bell, type LucideIcon, Settings } from "lucide-react";
import { Dialog, Popover, Tabs as TabsPrimitive } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import {
  floatingMotion,
  floatingOffset,
  sheetClasses,
} from "../../lib/floating.ts";
import { HintedButton } from "../../lib/hinted-button.tsx";
import { phoneQuery } from "../../lib/media.ts";
import { SheetContent } from "../../lib/sheet.tsx";
import { useMedia } from "../../lib/use-media.ts";
import { Avatar } from "../Avatar/Avatar.tsx";
import { Count } from "../Badge/Badge.tsx";
import { Button } from "../Button/Button.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { Skeleton } from "../Skeleton/Skeleton.tsx";
import { Tab, TabList } from "../Tabs/Tabs.tsx";

export interface NotificationItem {
  id: string;
  /** One or two lines, with the object in `<strong>`. */
  content: ReactNode;
  /** "2 min ago", "Yesterday". */
  time: ReactNode;
  /** The exact time, for machines. */
  dateTime?: string;
  /** The heading it sits under: "Today", "Earlier". */
  day: string;
  unread?: boolean;
  /** The tab it belongs to, such as `mentions` or `jobs`. */
  kind?: string;
  /** Who did it. */
  person?: { name: string; src?: string | null; id?: string };
  /** Or what it is about. Default: a bell. */
  icon?: LucideIcon;
  /** The icon's tone: `success` for a finished job, `danger` for a failed one. */
  tone?: "neutral" | "success" | "danger";
  /** Opens its object. Without it or `href`, the item is only text. */
  onOpen?: () => void;
  href?: string;
  /** One thing to do about it: Download, Reply. */
  action?: { label: string; icon?: LucideIcon; onClick: () => void };
}

export interface NotificationCentreProps {
  /** Newest first. */
  items: NotificationItem[];
  /** The first ones are on their way, so they aren't announced as new. */
  loading?: boolean;
  /** Called with an item's id when it is opened or acted on. Mark it read. */
  onRead: (id: string) => void;
  onReadAll: () => void;
  /** Opens the notification settings. */
  onSettings?: () => void;
  /** At the foot: a link to every notification. */
  footer?: ReactNode;
  /** The tabs after "All". Default: Mentions and Jobs. */
  tabs?: { kind: string; label: string }[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Default "Notifications". */
  title?: string;
  /** The bell's name, from the count it shows ("3", "9+"). Default "Notifications, <count> unread"; with none, the title. */
  bellLabel?: (unread: string) => string;
  /** Said when one arrives. Default "<count> new notifications". */
  arrivedLabel?: (count: number) => string;
  allLabel?: string;
  readAllLabel?: string;
  settingsLabel?: string;
  closeLabel?: string;
  unreadLabel?: string;
  /** Default "You're all caught up". */
  emptyLabel?: string;
  className?: string;
  /** The bell. */
  ref?: Ref<HTMLButtonElement>;
}

const defaultTabs = [
  { kind: "mentions", label: "Mentions" },
  { kind: "jobs", label: "Jobs" },
];

const TONES = {
  neutral: "bg-muted text-muted",
  success: "bg-success-subtle text-success-text",
  danger: "bg-danger-subtle text-danger-text",
} as const;

/**
 * The bell in the top bar, and what happened while people were away: finished
 * jobs, mentions, invitations and billing. It opens a panel under the bell,
 * and fills the screen on a phone.
 */
export function NotificationCentre({
  items,
  loading = false,
  open: openProp,
  onOpenChange,
  title = "Notifications",
  bellLabel = (unread) => `${title}, ${unread} unread`,
  arrivedLabel = (count) =>
    count === 1 ? "1 new notification" : `${String(count)} new notifications`,
  className,
  ref,
  ...props
}: NotificationCentreProps) {
  const phone = useMedia(phoneQuery);
  const [openState, setOpenState] = useState(false);
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  const unread = items.filter((i) => i.unread).length;
  const badge = unread > 9 ? "9+" : String(unread);
  const arrived = useArrivals(items, loading);

  const bell = (
    <Button
      ref={ref}
      variant="ghost"
      iconOnly
      aria-label={unread > 0 ? bellLabel(badge) : title}
      className={className}
    >
      <Icon icon={Bell} />
      {unread > 0 ? (
        <Count tone="brand" className="absolute -top-1 -right-1 shadow-count">
          {badge}
        </Count>
      ) : null}
    </Button>
  );
  const panel = (
    <Panel
      {...props}
      items={items}
      loading={loading}
      unread={unread}
      title={title}
      phone={phone}
      close={() => {
        setOpen(false);
      }}
    />
  );
  return (
    <>
      {phone ? (
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger asChild>{bell}</Dialog.Trigger>
          <SheetContent full>
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            {panel}
          </SheetContent>
        </Dialog.Root>
      ) : (
        <Popover.Root open={open} onOpenChange={setOpen}>
          <Popover.Trigger asChild>{bell}</Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={floatingOffset}
              aria-label={title}
              className={cn(
                sheetClasses,
                floatingMotion,
                "flex w-notifications-width max-w-full flex-col overflow-hidden rounded-lg outline-hidden",
              )}
            >
              {panel}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      )}
      <span role="status" className="sr-only">
        {/* A new element each time, so that the same words are said again. */}
        {arrived.count > 0 ? (
          <span key={arrived.turn}>{arrivedLabel(arrived.count)}</span>
        ) : null}
      </span>
    </>
  );
}

/** How many unread items the last change brought. */
function useArrivals(items: NotificationItem[], loading: boolean) {
  const known = useRef<Set<string>>(undefined);
  const [arrived, setArrived] = useState({ count: 0, turn: 0 });
  useEffect(() => {
    if (loading) return;
    const before = known.current;
    known.current = new Set(items.map((i) => i.id));
    if (!before) return;
    const count = items.filter((i) => i.unread && !before.has(i.id)).length;
    setArrived(({ turn }) => ({ count, turn: turn + 1 }));
  }, [items, loading]);
  return arrived;
}

type PanelProps = Omit<
  NotificationCentreProps,
  "open" | "onOpenChange" | "bellLabel" | "arrivedLabel" | "className" | "ref"
> & { unread: number; phone: boolean; close: () => void };

function Panel({
  items,
  loading = false,
  unread,
  onRead,
  onReadAll,
  onSettings,
  footer,
  tabs = defaultTabs,
  title,
  allLabel = "All",
  readAllLabel = "Mark all as read",
  settingsLabel = "Notification settings",
  closeLabel = "Close",
  unreadLabel = "Unread",
  emptyLabel = "You’re all caught up",
  phone,
  close,
}: PanelProps) {
  const [tab, setTab] = useState("");
  const shown = tab ? items.filter((i) => i.kind === tab) : items;
  const days = [...new Set(shown.map((i) => i.day))];
  return (
    <TabsPrimitive.Root
      value={tab || "all"}
      onValueChange={(next) => {
        setTab(next === "all" ? "" : next);
      }}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex items-center gap-2 pt-3 pr-3 pl-4">
        <h2
          aria-hidden={phone ? true : undefined}
          className="min-w-0 flex-1 truncate text-lg font-semibold text-strong"
        >
          {title}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={unread === 0}
          onClick={onReadAll}
        >
          {readAllLabel}
        </Button>
        {onSettings ? (
          <HintedButton
            icon={Settings}
            label={settingsLabel}
            onClick={() => {
              close();
              onSettings();
            }}
          />
        ) : null}
        {phone ? (
          <Dialog.Close asChild>
            <HintedButton label={closeLabel} />
          </Dialog.Close>
        ) : null}
      </div>
      <TabList aria-label={title} className="shrink-0 px-4">
        <Tab value="all">
          {allLabel}
          {unread > 0 ? (
            <>
              {" "}
              <Count tone="brand">{unread}</Count>
            </>
          ) : null}
        </Tab>
        {tabs.map((t) => (
          <Tab key={t.kind} value={t.kind}>
            {t.label}
          </Tab>
        ))}
      </TabList>
      <TabsPrimitive.Content
        value={tab || "all"}
        className={cn(
          "relative overflow-y-auto focus-visible:focus-inside",
          phone ? "min-h-0 flex-1" : "max-h-panel-list-max-height",
        )}
      >
        {loading && items.length === 0 ? (
          <div className="grid gap-4 px-4 py-4">
            <Skeleton className="h-control-lg" />
            <Skeleton className="h-control-lg" />
            <Skeleton className="h-control-lg" />
          </div>
        ) : shown.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-muted">
            <Icon icon={Bell} size="lg" />
            <p>{emptyLabel}</p>
          </div>
        ) : (
          days.map((day) => (
            <section key={day} aria-label={day}>
              <h3 className="px-4 pt-3 pb-1 text-section-label text-muted">
                {day}
              </h3>
              <ul>
                {shown
                  .filter((i) => i.day === day)
                  .map((item) => (
                    <Item
                      key={item.id}
                      item={item}
                      unreadLabel={unreadLabel}
                      onUse={(leave) => {
                        if (item.unread) onRead(item.id);
                        if (leave) close();
                      }}
                    />
                  ))}
              </ul>
            </section>
          ))
        )}
      </TabsPrimitive.Content>
      {footer ? (
        <div className="shrink-0 bg-subtle px-4 py-2 text-center text-sm">
          {footer}
        </div>
      ) : null}
    </TabsPrimitive.Root>
  );
}

/** The whole item opens its object; its action sits above that. */
const coverClasses =
  "block w-full cursor-pointer text-left text-inherit no-underline outline-hidden after:absolute after:inset-0 focus-visible:after:focus-outline focus-visible:after:focus-inside";

function Item({
  item,
  unreadLabel,
  onUse,
}: {
  item: NotificationItem;
  unreadLabel: string;
  onUse: (leave: boolean) => void;
}) {
  const { content, person, action, href, onOpen } = item;
  const text = (
    <>
      {item.unread ? (
        <>
          <span className="sr-only">{unreadLabel}:</span>{" "}
        </>
      ) : null}
      {content}
    </>
  );
  const open = () => {
    onUse(true);
    onOpen?.();
  };
  const tone = item.tone ?? "neutral";
  return (
    <li
      className={cn(
        "relative flex gap-3 border-b border-default py-3 pr-4 pl-5 [&_strong]:font-semibold [&_strong]:text-strong",
        (href ?? onOpen) && "hover:bg-state-hover",
      )}
    >
      {item.unread ? (
        // Level with the first line.
        <span aria-hidden="true" className="absolute top-3 left-2 pt-2.5">
          <span className="block size-status-dot rounded-full bg-brand" />
        </span>
      ) : null}
      {person ? (
        <Avatar {...person} />
      ) : (
        <span
          className={cn(
            "grid size-avatar-md shrink-0 place-items-center rounded-full",
            TONES[tone],
          )}
        >
          <Icon icon={item.icon ?? Bell} />
        </span>
      )}
      <div className="grid min-w-0 flex-1 justify-items-start gap-1">
        {href ? (
          <a href={href} onClick={open} className={coverClasses}>
            {text}
          </a>
        ) : onOpen ? (
          <button type="button" onClick={open} className={coverClasses}>
            {text}
          </button>
        ) : (
          <p>{text}</p>
        )}
        <time dateTime={item.dateTime} className="text-sm text-muted">
          {item.time}
        </time>
        {action ? (
          <Button
            size="xs"
            className="relative z-1 mt-1"
            onClick={() => {
              onUse(false);
              action.onClick();
            }}
          >
            {action.icon ? <Icon icon={action.icon} /> : null}
            {action.label}
          </Button>
        ) : null}
      </div>
    </li>
  );
}
