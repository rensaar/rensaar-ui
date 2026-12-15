# Toast

A brief confirmation that floats bottom-right and leaves by itself.

## Rules
- One line, past tense, no full stop: "Layout exported". Optional second line for the object.
- Disappears after 5 s; stays while hovered. Offer "Undo" for reversible destructive actions (`rw-toast--inverse`).
- **Error toast:** only for a background job that failed (an export, an upload) while the person was elsewhere. `circle-x` in `color-danger`, what failed and that nothing was lost, one action (Try again). It stays until dismissed and uses `role="alert"`. Errors in the current form or page are Alerts or field errors, not toasts.
- Stack at most three, newest at the bottom, 16px from the corner, `z-toast`.
