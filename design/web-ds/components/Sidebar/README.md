# Sidebar

The app's primary navigation, pinned on the left on desktop.

## Anatomy
`.rw-sidebar` (240px, `color-bg-subtle`, right hairline) → workspace switcher (`.rw-sidebar-brand` with the sun mark), search with ⌘K, `.rw-nav-section`s of `.rw-nav-item`s with optional `.rw-nav-label`, and `.rw-sidebar-foot` for settings and the account.

## Rules
- The current item is a raised white chip with `color-brand-text` (`aria-current="page"`).
- Items in a `.rw-nav-section` sit `space-1` (4 px) apart, at every size and in both themes. The current item's ring and, in dark, its drop shadow need that space, so the current item and a hovered neighbour always read as two chips. Hover fill and the current item's shadow are unchanged.
- Icons are Lucide at 16px, `color-text-muted`. Labels one or two words.
- Below `bp-lg` the sidebar becomes a sheet opened from a menu button in the top bar.
