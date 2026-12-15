# 0016. Accepted accessibility exceptions, and hit areas

- Status: accepted
- Date: 2026-12-15

## Context

Building version 2 showed where the approved design missed its own contrast
rules, and where a rule could not be followed as written. We sent the design
system's owner 26 points. Version 3.3 answers each one:
[`REVIEW-ANSWERS-v3.3.md`](../../design/web-ds-v3.1/REVIEW-ANSWERS-v3.3.md).
The result is the brand book's "Accessibility rules".

## Decision

**No exceptions for these.** Checkbox and radio edges, the switch track,
scrollbar thumbs and focus rings reach 3:1 on all six grounds. Version 3.3 took
the values that do, so no token differs from the approved reference.

**Focus rings follow their ground.** `color-focus-ring-on-inverse` is for
`color-surface-inverse`, and `color-focus-ring-on-band` for `color-bg-inverse`.
A component on one of them adds `focus-on-inverse` or `focus-on-band`, and every
focus ring inside it follows. An inverse toast adds it to its children only,
because the toast's own ring is drawn on the page.

**Accepted exceptions.**

- **Soft field edges:** [ADR 0015](0015-soft-edges-for-text-fields.md).
- **Search fields** in the top bar, the sidebar and a table's toolbar may go
  without a visible label. The search icon and the placeholder identify them,
  and they have an accessible name. No other field may.
- **Brand fills in dark.** `color-brand` filling a checked box, an on switch or
  a selected segment measures 2.7 to 2.9:1 on raised and overlay surfaces. The
  white tick, thumb or label identifies the state, and the edge of the unchecked
  control is 3:1. `pnpm check:contrast` checks the fill on `color-bg` and
  `color-surface`, and the white on the fill everywhere.

**Hit areas.** At least 24px with a fine pointer and 44px with a coarse one,
even where the control is drawn smaller. A multi-select has no room for a 44px
remove button on each chip, so on touch screens it shows a count that opens the
list, and choices are removed there.

## Consequences

- A new exception needs the owner's approval and a line here.
- `MultiCombobox` looks different on a touch screen. Its count has its own
  wording, `countLabel`.
