---
"@rensaar/ui": minor
---

Six components from Rensaar Design System 1.7:

- `Combobox` and `MultiCombobox` (`@rensaar/ui/combobox`): a field that
  filters a list as you type; the multiple version shows choices as
  removable tags. Built on downshift.
- `DatePicker`, `DateRangePicker` and `Calendar` (`@rensaar/ui/date-picker`),
  with `formatDate`, `parseDate` and `parseDateRange`: type a date day first
  or choose one; today has an accent bar. Built on DayPicker and date-fns.
- `NumberInput` (`@rensaar/ui/number-input`) with `parseNumber`: tabular,
  right-aligned figures with Indian grouping, a unit and optional steppers.
- `Drawer` and its parts (`@rensaar/ui/drawer`): a floating sheet, docked
  right from tablet and a bottom sheet on mobile.
- `Skeleton` (`@rensaar/ui/skeleton`): a slowly pulsing placeholder that holds
  still under reduced motion.
- `EmptyState` (`@rensaar/ui/empty-state`): plain and centred, with one
  action.

`Field` now gives its label an id (`useField().labelId`) so a combobox's list
is named by the field's label.
