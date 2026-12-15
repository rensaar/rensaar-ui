# 0006. Downshift for the combobox, DayPicker and date-fns for dates

- Status: accepted
- Date: 2026-12-13

> Version 2 keeps these libraries and restyles them to the Web Design System.

## Context

Design system 1.7 adds a combobox (single and multiple choice) and a date
picker with a range mode. ARCHITECTURE builds the library's interactive
components on Radix primitives, but Radix has neither a combobox nor a
calendar. Both carry a lot of keyboard and screen-reader behaviour that is
easy to get subtly wrong: `aria-activedescendant`, live status of the
options, typeahead, week and month keys, and dates across time zones.

Versions were checked with `npm view` on 2026-12-13:

| Package                 | Version | Considered for           |
| ----------------------- | ------- | ------------------------ |
| `downshift`             | 9.5.3   | combobox                 |
| `@ariakit/react`        | 0.4.44  | combobox                 |
| `react-aria-components` | 1.23.0  | combobox and date picker |
| `@daypicker/react`      | 10.0.2  | calendar                 |
| `react-day-picker`      | 10.0.2  | calendar (previous name) |
| `date-fns`              | 4.4.0   | parsing and formatting   |

downshift 9.6.0 was the latest, but it was published on 12 December 2026,
inside the workspace's minimum release age (24 hours), so pnpm rejects it.
The library pins 9.5.3 (10 December) rather than exempting the package from
that supply-chain check; move to 9.6 once it has aged.

## Decision

- **Combobox: downshift** (`useCombobox`, `useMultipleSelection`). It is
  headless hooks that follow the ARIA 1.2 combobox pattern and leave every
  element and class to us, so the component is styled only with theme
  utilities, as Radix ones are. Ariakit is still 0.x; React Aria Components
  would bring its own component model and styling hooks for one component.
- **Calendar: DayPicker, as `@daypicker/react`.** The project's README names
  `@daypicker/react` as the package name from v10 on; `react-day-picker` 10
  is the same code under the old name. Its `classNames` and `components`
  props let every part take theme utilities, it implements the grid
  pattern's keys, and it uses date-fns underneath.
- **Dates: date-fns 4**, already DayPicker's own date library, for
  `d MMM yyyy` display and for reading typed dates day first.
- The date picker's field and popover are ours (Radix Popover); only the
  calendar grid comes from DayPicker.

## Consequences

- Three runtime dependencies for `@rensaar/ui`, pinned exactly like the rest.
- The combobox list is positioned under its field, not portalled: it can be
  clipped by an ancestor with `overflow: hidden` (noted in its docs). The
  list itself scrolls, so axe treats it as a combobox popup.
- DayPicker's default day names ("December 16th") do not contain the number
  shown on the button as a word, which fails WCAG 2.5.3 (axe
  `label-content-name-mismatch`). `Calendar` overrides `labelDayButton` to
  name days day first: "Wednesday 16 December 2026".
- If Radix ships a combobox or calendar, revisit this.
