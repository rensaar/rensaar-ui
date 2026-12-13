---
"@rensaar/ui": minor
---

Fixes found by the reference app.

- `Combobox`, `MultiCombobox`, `DatePicker` and `DateRangePicker` now work in a plain `<form>`: with `name`, the form sends the chosen value (one entry per value for `MultiCombobox`), or the date as ISO `YYYY-MM-DD` (`<name>-start` and `<name>-end` for a range, or `startName`/`endName`), instead of the text shown. New export: `toISODate`.
- `PagePrevious` and `PageNext` honour `asChild`, so they can wrap a router link; the chevron goes inside it. A disabled step stays an inert link.
- `EmptyState` takes `titleLevel={1}` for a page that is only an empty state, such as a 404.
- The drawn box of `Checkbox`, `Radio` and `Switch` lets clicks through to its label, so tools and tests that click the control itself (Playwright's `check()`) land.
- README: the Next.js step uses Tailwind's Turbopack loader (`@tailwindcss/turbopack`), and the install step adds `lucide-react` for the icons an app passes in.
