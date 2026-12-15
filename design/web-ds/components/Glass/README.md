# Glass

Translucent "glass" surfaces let content show through things that float over it: the sticky app top bar, the marketing nav, and menus over busy content.

## How
- `.rw-glass` (sticky bars): `color-surface-glass` (72% white / 62% ink) + `backdrop-filter: blur(glass-blur) saturate(glass-saturate)` + `shadow-glass`, a hairline drawn inside instead of a border. Add `is-scrolled` once content passes under it for `shadow-md`.
- `.rw-glass-float` (the marketing nav pill, floating canvas toolbars): the same glass with `shadow-glass-float` — a 1px lit top edge (`color-glass-highlight`), a faint ring and a soft blue-tinted drop.
- `.rw-glass-strong` (86%, `glass-blur-strong`) for menus and popovers over imagery.
- The marketing nav is transparent at the very top of the page (`is-top`) and turns to glass after 8px of scroll.

## Rules
- Only on surfaces that float over scrolling or visual content. Never on cards, dialogs, sidebars or anything static — those stay solid.
- Text on glass uses the normal text tokens; the 72% floor keeps it at 4.5:1 over any content.
- Fallbacks are built in: without `backdrop-filter`, or under `prefers-reduced-transparency`, glass becomes the solid ground.
