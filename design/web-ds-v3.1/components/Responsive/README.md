# Responsive

One screen, three viewports. The same markup reflows; nothing is a separate mobile design.

## The grid
Mobile below `bp-tablet` (600px): 4 columns, `grid-gutter-mobile` 16, `page-margin-mobile` 16. Tablet from 600: 8 columns, 20 / 24. Desktop from `bp-desktop` (1024): 12 columns, 24 / 32, content up to `container-app` (1200). `bp-wide` (1280) only spreads stat cards four across and lets marketing reach full size.

## How things change
- **Navigation:** the sidebar pins from desktop; below it a menu button in the top bar opens it as a sheet.
- **Top bar:** breadcrumb from tablet; search fills the bar on mobile; ⌘K hint and help hide on mobile.
- **Page header:** title steps 24 → 26 → 28px (`heading-1-mobile`, `-tablet`, `heading-1`); actions wrap under the title on mobile.
- **Grids:** stat cards 1 → 2 → 4 up; main/side columns stack until desktop; forms are one column on mobile.
- **Collections:** a data table becomes a Record list on mobile (`rw-only-mobile` / `rw-hide-mobile`); secondary tables just scroll sideways.
- **Dialogs** become bottom sheets on mobile; **drawers** go full width.
- **Touch** (`pointer: coarse`), whatever the width: controls step up to `control-lg` (44px, `target-touch`) and field text to 16px (`input-text-touch`).

## Implementation
Mobile first. Components respond to their container, not the window: put `.rw-root` (a `container: rw / inline-size`) on the element that holds the app, and write `@container rw (min-width: 600px)` / `(min-width: 1024px)`. In Tailwind (`@rensaar/ui`) these are the `tablet:` and `desktop:` variants plus `@container` variants at the same widths. Never write a breakpoint that isn't a token.
