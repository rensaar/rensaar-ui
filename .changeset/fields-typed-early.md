---
"@rensaar/ui": patch
---

Every field keeps what a person types before React runs the page, and tells the
app once: `Input`, `SearchInput`, `NumberInput`, `DatePicker`,
`DateRangePicker`, `Combobox`, `MultiSelect` and `OtpInput`, as `Textarea`
already does. A form no longer sends the old value. An `Input` without an `id`
now gets one.
