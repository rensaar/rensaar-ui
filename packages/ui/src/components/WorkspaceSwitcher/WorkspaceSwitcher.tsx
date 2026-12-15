"use client";

import {
  type PointerEvent,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Check, ChevronsUpDown, type LucideIcon } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "../../lib/cn.ts";
import { phoneQuery } from "../../lib/media.ts";
import { SheetContent, SheetHeader } from "../../lib/sheet.tsx";
import { useMedia } from "../../lib/use-media.ts";
import { Avatar } from "../Avatar/Avatar.tsx";
import { Count } from "../Badge/Badge.tsx";
import { Icon } from "../Icon/Icon.tsx";
import { SearchInput } from "../Input/SearchInput.tsx";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "../Menu/Menu.tsx";

export interface Workspace {
  id: string;
  name: string;
  /** The company's logo. Default: its initials. */
  logo?: string | null;
  /** "Business", "Team", "Trial". */
  plan: string;
  /** The person's own role there: "Owner", "Designer". */
  role?: string;
  /** Shown under the current workspace's name on the button: "42 seats". */
  seats?: string;
  /** For a trial: shown in place of the role, in amber for the last three days. */
  trialDaysLeft?: number;
}

/** Something to do about workspaces, under the list. */
export interface WorkspaceAction {
  label: string;
  icon: LucideIcon;
  /** The keys that do the same, shown at the end: "G S". */
  shortcut?: string;
  /** How many wait for the person, such as pending invitations. Hidden at 0. */
  count?: number;
  onSelect: () => void;
}

export interface WorkspaceSwitcherProps {
  workspaces: Workspace[];
  currentId: string;
  /** Open the same kind of screen there if it has one, or its Home. */
  onSwitch: (id: string) => void;
  /** Groups of actions: create and invitations, then settings. */
  actions?: WorkspaceAction[][];
  /** Only the avatar, for a collapsed sidebar or a phone's top bar. */
  compact?: boolean;
  /** The button's name starts with this. Default "Switch workspace". */
  label?: string;
  /** Default "Workspaces". */
  listLabel?: string;
  /** The search's name, shown from six workspaces. Default "Find a workspace". */
  searchLabel?: string;
  /** Default "No workspaces match". */
  emptyLabel?: string;
  /** Default "<count> days left". */
  daysLeftLabel?: (days: number) => string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** The menu has a search from this many. */
const SEARCH_FROM = 6;

/**
 * Moves between the companies people work for, at the top of the sidebar. It
 * shows even with one workspace, so that creating and joining stay in reach.
 * On a phone the menu is a sheet.
 */
export function WorkspaceSwitcher({
  workspaces,
  currentId,
  onSwitch,
  actions = [],
  compact = false,
  label = "Switch workspace",
  listLabel = "Workspaces",
  searchLabel = "Find a workspace",
  emptyLabel = "No workspaces match",
  daysLeftLabel = (days) =>
    days === 1 ? "1 day left" : `${String(days)} days left`,
  className,
  ref,
}: WorkspaceSwitcherProps) {
  const phone = useMedia(phoneQuery);
  const searchId = useId();
  const [open, setOpenState] = useState(false);
  const [query, setQuery] = useState("");
  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (next) setQuery("");
  };
  const current = workspaces.find((w) => w.id === currentId);
  const searchable = workspaces.length >= SEARCH_FROM;
  const q = query.trim().toLowerCase();
  const shown = workspaces.filter((w) => w.name.toLowerCase().includes(q));
  const choose = (id: string) => {
    if (id !== currentId) onSwitch(id);
  };

  const trigger = (
    <button
      ref={ref}
      type="button"
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-sm text-left font-sans text-md text-default transition-control hover:bg-state-hover aria-expanded:bg-state-hover",
        compact
          ? "size-control-lg justify-center pointer-coarse:size-touch"
          : "min-h-control-lg w-full px-2 py-1",
        className,
      )}
    >
      <WorkspaceAvatar workspace={current} />
      <span className="sr-only">
        {current && compact
          ? `${label}: ${current.name}`
          : current
            ? `${label}:`
            : compact
              ? label
              : null}
      </span>{" "}
      {compact ? null : (
        <>
          <Name name={current?.name ?? label}>
            {current
              ? [current.plan, current.seats].filter(Boolean).join(" · ")
              : null}
          </Name>
          <Icon icon={ChevronsUpDown} className="shrink-0 text-muted" />
        </>
      )}
    </button>
  );
  const search = searchable ? (
    <SearchInput
      id={searchId}
      size={phone ? "md" : "sm"}
      aria-label={searchLabel}
      placeholder={searchLabel}
      value={query}
      onChange={(event) => {
        setQuery(event.target.value);
      }}
      className={phone ? "mx-3 mb-2" : "mb-1"}
    />
  ) : null;
  const content = (w: Workspace) => (
    <>
      <WorkspaceAvatar workspace={w} />
      <Name name={w.name}>
        {w.plan}
        {w.trialDaysLeft !== undefined ? (
          <>
            {" · "}
            <span
              className={w.trialDaysLeft <= 3 ? "text-warning-text" : undefined}
            >
              {daysLeftLabel(w.trialDaysLeft)}
            </span>
          </>
        ) : w.role ? (
          ` · ${w.role}`
        ) : null}
      </Name>
    </>
  );
  const none =
    shown.length === 0 ? (
      <p role="status" className="px-2 py-1.5 text-md text-muted">
        {emptyLabel}
      </p>
    ) : null;

  if (phone)
    return (
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
        <SheetContent>
          <SheetHeader title={listLabel} closeLabel="Close" />
          {search}
          <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-safe">
            <ul aria-label={listLabel}>
              {shown.map((w) => (
                <li key={w.id}>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-current={w.id === currentId ? "true" : undefined}
                      onClick={() => {
                        choose(w.id);
                      }}
                      className={cn(sheetRow, "min-h-control-xl")}
                    >
                      {content(w)}
                      {w.id === currentId ? (
                        <Icon
                          icon={Check}
                          className="shrink-0 text-brand-text"
                        />
                      ) : null}
                    </button>
                  </Dialog.Close>
                </li>
              ))}
            </ul>
            {none}
            {actions.map((group) => (
              <ul
                key={group.map((a) => a.label).join()}
                className="-mx-2 mt-1 border-t border-default px-2 pt-1"
              >
                {group.map((a) => (
                  <li key={a.label}>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        onClick={a.onSelect}
                        className={cn(sheetRow, "min-h-touch")}
                      >
                        <Icon icon={a.icon} className="text-muted" />
                        {a.label}
                        <ActionCount>{a.count}</ActionCount>
                      </button>
                    </Dialog.Close>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </SheetContent>
      </Dialog.Root>
    );

  const rowClasses = cn(
    "min-h-control-lg",
    searchable && "hover:bg-state-hover",
  );
  // A menu moves the focus with the pointer. Not away from someone typing.
  const keepTyping = (event: PointerEvent) => {
    if (document.activeElement?.id === searchId) event.preventDefault();
  };
  const quiet = searchable
    ? { onPointerMove: keepTyping, onPointerLeave: keepTyping }
    : {};
  const list = (
    <>
      <MenuLabel>{listLabel}</MenuLabel>
      <MenuRadioGroup value={currentId} onValueChange={choose}>
        {shown.map((w) => (
          <MenuRadioItem
            key={w.id}
            value={w.id}
            textValue={w.name}
            checkAt="end"
            className={rowClasses}
            {...quiet}
          >
            {content(w)}
          </MenuRadioItem>
        ))}
      </MenuRadioGroup>
      {none}
      {actions.map((group) => (
        <div key={group.map((a) => a.label).join()} role="presentation">
          <MenuSeparator />
          {group.map((a) => (
            <MenuItem
              key={a.label}
              onSelect={a.onSelect}
              shortcut={a.shortcut}
              className={rowClasses}
              {...quiet}
            >
              <Icon icon={a.icon} />
              {a.label}
              <ActionCount>{a.count}</ActionCount>
            </MenuItem>
          ))}
        </div>
      ))}
    </>
  );
  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger asChild aria-haspopup={searchable ? "dialog" : "menu"}>
        {trigger}
      </MenuTrigger>
      <MenuContent
        align="start"
        aria-label={label}
        className="w-workspace-menu-width"
        // A menu can't hold a field, so with a search it is a dialog that holds both.
        {...(searchable
          ? { role: "dialog", "aria-orientation": undefined }
          : {})}
      >
        {searchable ? (
          <>
            <MenuSearch>{search}</MenuSearch>
            <div
              role="menu"
              aria-label={listLabel}
              onKeyDownCapture={(event) => {
                const first =
                  event.currentTarget.querySelector('[role^="menuitem"]');
                const up = event.key === "ArrowUp" && event.target === first;
                if (!up && !(event.key === "Tab" && event.shiftKey)) return;
                event.preventDefault();
                event.stopPropagation();
                document.getElementById(searchId)?.focus();
              }}
            >
              {list}
            </div>
          </>
        ) : (
          list
        )}
      </MenuContent>
    </Menu>
  );
}

const sheetRow =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-2 text-left text-md text-default hover:bg-state-hover";

/**
 * A search at the top of a menu. It takes the focus as the menu opens, keeps
 * its letters from the menu's own type-to-find, and Arrow Down or Tab goes to
 * the list.
 */
function MenuSearch({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // After the menu has put the focus on itself.
    const frame = requestAnimationFrame(() => {
      ref.current?.querySelector("input")?.focus();
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div
      ref={ref}
      onKeyDown={(event) => {
        const tab = event.key === "Tab" && !event.shiftKey;
        if (event.key === "Escape" || (event.key === "Tab" && !tab)) return;
        event.stopPropagation();
        if (event.key !== "ArrowDown" && !tab) return;
        event.preventDefault();
        ref.current?.parentElement
          ?.querySelector<HTMLElement>('[role^="menuitem"]')
          ?.focus();
      }}
    >
      {children}
    </div>
  );
}

function ActionCount({ children }: { children: number | undefined }) {
  return children ? (
    <>
      {" "}
      <Count tone="brand" className="ml-auto">
        {children}
      </Count>
    </>
  ) : null;
}

function WorkspaceAvatar({ workspace }: { workspace: Workspace | undefined }) {
  return (
    <Avatar
      shape="square"
      size="sm"
      name={workspace?.name}
      id={workspace?.id}
      src={workspace?.logo}
    />
  );
}

function Name({ name, children }: { name: string; children: ReactNode }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col leading-sm">
      <span className="truncate font-semibold text-strong">{name}</span>{" "}
      <span className="truncate text-xs leading-sm text-muted">{children}</span>
    </span>
  );
}
