---
"@rensaar/ui": patch
---

Inside the dark surfaces, page colours no longer show through:

- A key cap in any `Tooltip` (a `Kbd` or `Shortcut` in its `content`) takes the
  tooltip's colours, with no shadow. Tool hints did this already; now every
  tooltip does.
- The dismiss button of an inverse `Toast` is drawn in the toast's text colour,
  not the muted one.
