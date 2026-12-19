"use client";

import { useSyncExternalStore } from "react";

/** Whose keyboard: Apple's, or that of Windows and Linux. */
export type KeyPlatform = "apple" | "other";

const never = () => () => undefined;

/** The person's own platform. On the server, and until the page is interactive, Apple's. */
export function useKeyPlatform(): KeyPlatform {
  return useSyncExternalStore(
    never,
    () =>
      /mac|iphone|ipad|ipod/i.test(navigator.platform) ? "apple" : "other",
    () => "apple",
  );
}

const SYMBOL = /[⌘⌃⌥⇧↵⌫↑↓←→]|[^⌘⌃⌥⇧↵⌫↑↓←→]+/gu;
/** In the order Windows and Linux write them. */
const WORDS: Partial<Record<string, string>> = {
  "⌘": "Ctrl",
  "⌃": "Ctrl",
  "⌥": "Alt",
  "⇧": "Shift",
  "↵": "Enter",
  "⌫": "Backspace",
};
const ORDER = ["Ctrl", "Alt", "Shift"];

/** Keys whose names have a space in them, which isn't a step here. */
const NAMED = /Page (Up|Down)/g;

/**
 * "⇧⌘Z" as its caps, one for each key, and "G S" as two steps. "Page Up" and
 * "Page Down" are one key each. Elsewhere than on Apple's keyboards the
 * symbols become words: Ctrl, Shift, Z.
 */
export function keyCaps(keys: string, platform: KeyPlatform): string[][] {
  return keys
    .replace(NAMED, "Page\u00A0$1")
    .split(" ")
    .filter(Boolean)
    .map((step) => {
      const caps = (step.match(SYMBOL) ?? []).map(
        (key) =>
          key.charAt(0).toUpperCase() + key.slice(1).replace("\u00A0", " "),
      );
      if (platform === "apple") return caps;
      const words = [...new Set(caps.map((key) => WORDS[key] ?? key))];
      return [
        ...ORDER.filter((key) => words.includes(key)),
        ...words.filter((key) => !ORDER.includes(key)),
      ];
    });
}

/** The same as text, for a name: "⇧⌘Z", "Ctrl Shift Z", "G then S". */
export function keyText(keys: string, platform: KeyPlatform): string {
  return keyCaps(keys, platform)
    .map((step) => step.join(platform === "apple" ? "" : " "))
    .join(" then ");
}

/** The names ARIA gives the keys that we write as a symbol or in short. */
const ARIA: Partial<Record<string, string>> = {
  "⌃": "Control",
  "⌥": "Alt",
  "⇧": "Shift",
  "↵": "Enter",
  "⌫": "Backspace",
  "↑": "ArrowUp",
  "↓": "ArrowDown",
  "←": "ArrowLeft",
  "→": "ArrowRight",
  "−": "-",
  Esc: "Escape",
  "Page Up": "PageUp",
  "Page Down": "PageDown",
};

/**
 * The same for `aria-keyshortcuts`: "Shift+Meta+Z". ARIA can't say one key
 * after another, so "G S" gives nothing.
 */
export function ariaKeys(
  keys: string,
  platform: KeyPlatform,
): string | undefined {
  const [step, next] = keyCaps(keys, "apple");
  if (!step || next) return undefined;
  const command = platform === "apple" ? "Meta" : "Control";
  return step
    .map((key) => (key === "⌘" ? command : (ARIA[key] ?? key)))
    .join("+");
}
