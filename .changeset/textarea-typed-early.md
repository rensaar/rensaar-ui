---
"@rensaar/ui": patch
---

`Textarea` keeps what a person types before React runs the page. The text is
sent with the form, and `onChange` is called with it once React runs. It works
with `value` and with `defaultValue`. A `Textarea` without an `id` now gets one.
