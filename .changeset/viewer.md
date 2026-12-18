---
"@rensaar/ui": minor
"@rensaar/tokens": minor
---

Add `Viewer`, which shows one thing large over the whole window, such as a diagram on a Canvas (design system 3.44). Back, Escape and Close close it; it can hide its head and use the browser's full screen; Page Up and Page Down move through a set. `VIEWER_SHORTCUTS` is its group for KeyboardShortcuts. Also from `@rensaar/ui/viewer`.

The theme gains safe-area utilities (`pt-safe`, `px-safe`, `top-safe`, `right-safe`, `canvas-insets-safe`) and the Viewer head's grid templates. Canvas tool slots now move in by the safe area where a page sets `canvas-insets-safe`, and sit where they did otherwise. `Shortcut` reads "Page Up" and "Page Down" as one key each.
