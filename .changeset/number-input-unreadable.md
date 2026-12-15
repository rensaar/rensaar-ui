---
"@rensaar/ui": patch
---

`NumberInput` with a `name`: text that is not a number is sent as it was typed.
It was sent as an empty value, or as the last number typed, so a form with
`noValidate` could save the wrong figure without an error. Check the value on
the server.
