---
"@rensaar/ui": patch
---

In dark, a surface with a shadow has one edge, not two: its border is
`color-border-elevated`, transparent in dark, so the shadow's ring is the edge.
In light nothing changes.

- `Card` (raised), `Toast`, `Popover`, `Menu`, `HoverCard`, the lists of
  `Combobox`, `MultiSelect`, `DatePicker` and `FilterBuilder`,
  `NotificationCentre`, `TableWrap`, `RecordList`, `Dialog`, `CommandPalette`,
  `Drawer`, `JobProgress`, `OnboardingChecklist`, `FileUpload`'s file row,
  `ChartHint`, and the marketing `FeatureGrid` and `Pricing` cards.
- An interactive `Card` and a feature card take `color-border-elevated-strong` on
  hover.
- The navigation sheets (`AppShell` on a phone or tablet, the `SiteNav` menu)
  have the ring as their edge in dark. The docked sidebar keeps its border.
- A `flat` card has no shadow, so it keeps `color-border` in both themes.
