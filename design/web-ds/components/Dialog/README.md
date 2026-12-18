# Dialog

A modal for a decision or a short task that blocks the page.

## Anatomy
`.rw-scrim` backdrop, `.rw-dialog` (`dialog-width-md`, 520px, `radius-lg`, `shadow-xl`) → header (title, optional `.rw-dialog-icon` for destructive confirmations), body, footer on `color-bg-subtle` with Cancel then the action on the right.

## Rules
- Title is the question or task ("Delete Pavagada Phase 2?"); the action button repeats the verb ("Delete project"), never "OK" or "Yes".
- A ghost close button sits top-right; Escape and the scrim also close it; focus is trapped and returns to the trigger.
- The scrim is `color-scrim` with a `blur-scrim` (2px) backdrop blur, so the page recedes without turning muddy.
- Longer tasks go in a Drawer or their own page. To show 1 thing large, such as a diagram, use a Viewer: it fills the window.
