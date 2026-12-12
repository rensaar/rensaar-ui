---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

The rest of the design system's 1.2 components: `Breadcrumb`, `Pagination`
(with `pageRange`), `Alert`, `Toast`, `Tooltip`, `Menu`, `Popover`,
`Progress` and `Spinner`, each with its own subpath. Toast, Tooltip, Menu and
Popover are built on Radix; the menu is not modal, like the design system's
app template.

`@rensaar/tokens` adds the 18px `status` icon size from the Alert and Toast
cards. `@rensaar/ui/theme.css` adds `animate-progress` and `animate-spinner`
(the design system's two loops, on its motion tokens) and
`animation-reduced`, which slows them to `duration-reduced` under
`motion-reduce:`.
