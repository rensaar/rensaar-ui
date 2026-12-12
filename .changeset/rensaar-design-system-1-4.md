---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

Rensaar Design System 1.4: component measurements are tokens.
`@rensaar/tokens` adds the 45 `--rs-*` component tokens (button, tag, field,
input, textarea, select, radio and checkbox, switch, segmented control, card,
table, tabs, pagination, alert, dialog, toast, tooltip, menu, progress,
spinner, and the sun-mark lockup) and the `component` constant.
`@rensaar/ui/theme.css` exposes each length as a spacing name of the same
name (`gap-button-gap`, `size-choice-size`, `max-w-dialog-width`, …), plus
`tracking-tag`, `shadow-radio-dot`, `border-choice` and `scrollbar-none`.

Components now match `bundle.css` exactly: Button gap and side padding, Tag
padding and tracking, Field label and message spacing, Input padding,
Textarea minimum height (it no longer sets `rows`), Radio size, stroke, ring
and gap, Segmented control padding and gap, Card meta gap, Table minimum
width (480px, scrolling inside its wrap), Navigation's hidden scrollbar on
the mobile links row, and Dialog width (440px from tablet up, was 600px).
