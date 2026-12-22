# Alert

An inline message about a page or a section, in the flow of the content.

## Variants
Info (default, brand tint), `--success`, `--warning`, `--danger`. Each has its icon: `info`, `circle-check`, `triangle-alert`, `circle-x`.

## Rules
- A title only when there is also a body. Say what happened and what to do next; link the action.
- **Links and Buttons.** A link inside the text is underlined, so it is told apart from the words around it. A Button in an Alert (`.rw-alert-actions`) is never underlined, also when it is an `a`: it is a Button, with a Button's look. Use `rw-btn--secondary rw-btn--sm` for the action, never primary: the page keeps its own primary action. A dismiss is a ghost icon button.
- Use `.rw-banner` (full-width brand bar) only for account-wide messages such as a trial ending.
- Use a Toast for confirmations that need no action.
