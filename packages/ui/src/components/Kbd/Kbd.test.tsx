import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ariaKeys, keyText } from "../../lib/shortcut.ts";
import { Kbd } from "./Kbd.tsx";
import { Shortcut } from "./Shortcut.tsx";

const caps = () =>
  [...document.querySelectorAll("kbd")].map((k) => k.textContent);
const on = (platform: string) =>
  vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);

describe("Kbd", () => {
  it("is a key", () => {
    render(<Kbd>Esc</Kbd>);
    expect(screen.getByText("Esc").tagName).toBe("KBD");
  });
});

describe("Shortcut", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(["MacIntel", "iPhone", "iPad"])("has Apple's symbols on %s", (p) => {
    on(p);
    render(<Shortcut keys="⇧⌘Z" />);
    expect(caps()).toEqual(["⇧", "⌘", "Z"]);
  });

  it.each(["Win32", "Linux x86_64"])("has words, Ctrl first, on %s", (p) => {
    on(p);
    render(<Shortcut keys="⇧⌘Z" />);
    expect(caps()).toEqual(["Ctrl", "Shift", "Z"]);
  });

  it("says then between keys pressed one after the other", () => {
    const { container } = render(<Shortcut keys="G S" platform="apple" />);
    expect(caps()).toEqual(["G", "S"]);
    expect(container.textContent.trim().replace(/\s+/g, " ")).toBe("G then S");
  });

  it("renders Apple's on the server, where the platform isn't known", () => {
    expect(renderToString(<Shortcut keys="⌘K" />)).toContain("⌘");
  });
});

describe("keyText", () => {
  it.each([
    ["⌘E", "⌘E", "Ctrl E"],
    ["⌥↑", "⌥↑", "Alt ↑"],
    ["⌘↵", "⌘↵", "Ctrl Enter"],
    ["⌫", "⌫", "Backspace"],
    ["⇧1", "⇧1", "Shift 1"],
    ["F2", "F2", "F2"],
    ["esc", "Esc", "Esc"],
    ["+", "+", "+"],
    ["G S", "G then S", "G then S"],
    ["Page Up", "Page Up", "Page Up"],
    ["⇧Page Down", "⇧Page Down", "Shift Page Down"],
  ])("writes %s", (keys, apple, other) => {
    expect(keyText(keys, "apple")).toBe(apple);
    expect(keyText(keys, "other")).toBe(other);
  });
});

describe("ariaKeys, for aria-keyshortcuts", () => {
  it.each([
    ["H", "apple", "H"],
    ["⇧⌘Z", "apple", "Shift+Meta+Z"],
    ["⇧⌘Z", "other", "Shift+Control+Z"],
    ["−", "apple", "-"],
    ["Esc", "other", "Escape"],
    ["Page Up", "other", "PageUp"],
    ["↵", "apple", "Enter"],
  ] as const)("%s on %s is %s", (keys, platform, expected) => {
    expect(ariaKeys(keys, platform)).toBe(expected);
  });

  it("has no form for one key after another", () => {
    expect(ariaKeys("G S", "apple")).toBeUndefined();
  });
});
