# NotFoundPage

404: the address doesn't lead anywhere the person can see.

## Rules
- `.rw-system`: centred, one illustration from the Illustrations card (`no-results`), the code in `.rw-system-code` (mono, `color-brand-text`), an `h1` that says what happened in the product's words, one or two sentences on why and what to do, then actions: Go to projects (primary) and Search with its shortcut.
- If the person lacks access rather than the page being gone, show NoAccessPage, unless even naming the project would leak information; then use this page.
- Inside the app, keep the app shell (sidebar, top bar) around the message; this full page is for signed-out or broken routes.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
