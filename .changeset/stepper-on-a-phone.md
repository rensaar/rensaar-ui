---
"@rensaar/ui": minor
---

`Stepper`: on a phone the current step's label has a line of its own below the circles, so five steps fit at 360px (#111). A locked step has a dashed circle, also when the Stepper works out the states itself, and an open one keeps the solid circle. `lockedLabel` and `openLabel` are read after those steps' labels: use them to say why a step is locked. The list is now inside a `nav`, which takes the `aria-label` and `className`; `ref` and other props still go to the `ol`.
