"use client";

import { Fragment, type ReactNode, useEffect, useId, useState } from "react";
import {
  type KeyPlatform,
  keyText,
  useKeyPlatform,
} from "../../lib/shortcut.ts";
import { Button } from "../Button/Button.tsx";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../Dialog/Dialog.tsx";
import { SearchInput } from "../Input/SearchInput.tsx";
import { Shortcut } from "../Kbd/Shortcut.tsx";

export interface KeyboardShortcut {
  /** What it does: "Duplicate". */
  label: string;
  /** The keys as a Mac prints them: "⌘D", "G P". A list is any one of them. */
  keys: string | readonly string[];
  /** After the keys: "+ drag". */
  note?: string;
}

export interface KeyboardShortcutGroup {
  /** Where they work: "General", "Layout editor tools". */
  label: string;
  shortcuts: KeyboardShortcut[];
  /** They don't work on this screen: found by a search, but not listed. */
  elsewhere?: boolean;
}

export interface KeyboardShortcutsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** From the same list that the app binds its keys with, so that they always agree. */
  groups: KeyboardShortcutGroup[];
  /** Open it with "?" anywhere but in a field. Default true. */
  hotkey?: boolean;
  /** Default "Keyboard shortcuts". */
  title?: ReactNode;
  /** Default "Search shortcuts". */
  searchLabel?: string;
  /** Default `No shortcut for "<query>"`. */
  emptyLabel?: (query: string) => ReactNode;
  /** The keyboards' names. Default macOS and Windows. */
  platformLabels?: Record<KeyPlatform, string>;
  /** Default "Showing <name> keys." */
  showingLabel?: (name: string) => ReactNode;
  /** Default "Show <name> keys". */
  switchLabel?: (name: string) => ReactNode;
  /** The close button's name. Default "Close". */
  closeLabel?: string;
}

const listOf = (keys: string | readonly string[]) =>
  typeof keys === "string" ? [keys] : keys;

const squash = (text: string) => text.toLowerCase().replace(/\s+/g, "");

/** Whether someone is typing, where "?" is a letter like any other. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    target.closest("input, textarea, select, [role=textbox]") !== null);

/** Every keyboard shortcut in one place, opened with "?" or from a Help menu. */
export function KeyboardShortcuts({
  open,
  onOpenChange,
  groups,
  hotkey = true,
  title = "Keyboard shortcuts",
  searchLabel = "Search shortcuts",
  emptyLabel = (query) => `No shortcut for “${query}”`,
  platformLabels = { apple: "macOS", other: "Windows" },
  showingLabel = (name) => `Showing ${name} keys.`,
  switchLabel = (name) => `Show ${name} keys`,
  closeLabel,
}: KeyboardShortcutsProps) {
  const own = useKeyPlatform();
  const [chosen, setChosen] = useState<KeyPlatform | null>(null);
  const [query, setQuery] = useState("");
  const id = useId();
  const platform = chosen ?? own;
  const other = platform === "apple" ? "other" : "apple";
  useEffect(() => {
    if (!hotkey) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "?" ||
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        typing(event.target)
      )
        return;
      event.preventDefault();
      onOpenChange(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [hotkey, onOpenChange]);

  // However it was opened, it opens with every shortcut.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setQuery("");
  }

  const q = squash(query);
  const shown = groups
    .filter((g) => q !== "" || !g.elsewhere)
    .map((g) => ({
      ...g,
      shortcuts: g.shortcuts.filter(
        (s) =>
          q === "" ||
          s.label.toLowerCase().includes(query.trim().toLowerCase()) ||
          listOf(s.keys).some((keys) =>
            squash(keyText(keys, platform)).includes(q),
          ),
      ),
    }))
    .filter((g) => g.shortcuts.length > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        aria-describedby={undefined}
        className="@container"
        style={{ maxHeight: "calc(100dvh - 2 * var(--rw-space-6))" }}
      >
        <DialogHeader closeLabel={closeLabel}>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <SearchInput
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          className="mx-6 mt-3 mb-2"
        />
        <div
          // Scrolled with the keys.
          tabIndex={0}
          role="group"
          aria-label={typeof title === "string" ? title : undefined}
          className="grid min-h-0 flex-1 auto-rows-max gap-x-8 gap-y-5 overflow-y-auto rounded-xs px-6 pt-2 pb-5 @tablet:grid-cols-2"
        >
          {shown.map((g, i) => (
            <section key={g.label} aria-labelledby={`${id}-${String(i)}`}>
              <h3
                id={`${id}-${String(i)}`}
                className="mb-2 text-sm font-semibold text-strong"
              >
                {g.label}
              </h3>
              <dl>
                {g.shortcuts.map((s) => (
                  <div
                    key={s.label}
                    className="flex min-h-target-compact items-center justify-between gap-3 border-b border-default py-1"
                  >
                    <dt>{s.label}</dt>
                    <dd className="flex items-center gap-1 text-sm text-muted">
                      {listOf(s.keys).map((keys, at) => (
                        <Fragment key={keys}>
                          {at > 0 ? <span className="sr-only">or</span> : null}
                          <Shortcut keys={keys} platform={platform} />
                        </Fragment>
                      ))}
                      {s.note}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
          <p role="status" className="text-muted">
            {shown.length === 0 ? emptyLabel(query.trim()) : null}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-1 border-t border-default bg-subtle px-6 pt-3 pb-safe text-sm text-muted tablet:rounded-b-lg-inner tablet:pb-3">
          {showingLabel(platformLabels[platform])}{" "}
          <Button
            variant="link"
            size="sm"
            onClick={() => {
              setChosen(other);
            }}
          >
            {switchLabel(platformLabels[other])}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
