# NoAccessPage

The address exists, but the person can't open it.

## Rules
- Same `.rw-system` layout as the 404, with the `site-boundary` illustration and "No access" as the code (no number: 403 means nothing to people).
- Name what they tried to open and whose it is, if the person may know that (they followed a link from a teammate). If even naming it would leak something, show the 404 instead.
- Actions: **Request access** (primary) sends the owner a request; the button then becomes "Request sent" with a check, disabled, and a line says who will answer. **Switch workspace** (secondary) opens the WorkspaceSwitcher menu.
- Say who is signed in, with "Use a different account": the commonest cause is the wrong account.
- Inside the app, keep the app shell around the message.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
