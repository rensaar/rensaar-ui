# Toast

A brief confirmation that floats bottom-right and leaves by itself.

## Rules
- One line, past tense, no full stop: "Layout exported". Optional second line for the object.
- Disappears after 5 s; stays while hovered. Offer "Undo" for reversible destructive actions (`rw-toast--inverse`).
- Errors that need action are Alerts or Dialogs, not toasts.
- Stack at most three, newest at the bottom, 16px from the corner, `z-toast`.
