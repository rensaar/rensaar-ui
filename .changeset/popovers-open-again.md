---
"@rensaar/ui": patch
---

`Popover`, `DatePicker`, `DateRangePicker`, `NotificationCentre`, `MultiSelect` and `FilterBuilder` open again, with the focus in them, when their button is clicked while they are still fading out. Before, the focus stayed on the button, and `FilterBuilder` did not open.
