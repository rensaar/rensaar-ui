---
"@rensaar/ui": patch
---

`Checkbox`, `Radio` and `Switch` (and the row checkboxes of `Table`): the native input now lies, transparent, exactly over the drawn box, track or dot, so a click there lands on the input itself. Playwright's `locator.check()` and similar tools now work on the control. 1.1.0 said this already, but only stopped the drawn part taking the click: the input was still clipped to 1px and the label took it. No change to how the controls look or behave for people.
