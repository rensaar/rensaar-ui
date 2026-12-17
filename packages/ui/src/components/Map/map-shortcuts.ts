import type { KeyboardShortcutGroup } from "../KeyboardShortcuts/KeyboardShortcuts.tsx";

/** The keys a `SiteMap` answers to, for `KeyboardShortcuts` on a page with one. */
export const SITE_MAP_SHORTCUTS: KeyboardShortcutGroup = {
  label: "Site map",
  shortcuts: [
    { label: "Move the map", keys: ["←", "→", "↑", "↓"] },
    { label: "Zoom in, zoom out", keys: ["+", "−"] },
    { label: "Fit the site", keys: "F" },
    { label: "Zoom to selection", keys: "Z" },
    { label: "Pan tool", keys: "H" },
    { label: "Select area", keys: "S" },
    { label: "Next or previous shape in view", keys: ["]", "["] },
    { label: "Select the shape in focus", keys: "Enter" },
    { label: "Mark as plot", keys: "P" },
    { label: "Mark as obstacle", keys: "O" },
    { label: "Leave out", keys: "L" },
    { label: "Clear the selection", keys: "Esc" },
  ],
};
