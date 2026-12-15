# ServerErrorPage

500: something failed on our side.

## Rules
- Same layout as the 404, with the `cable-route` illustration. Say the problem is ours, say what is safe ("everything up to your last save is stored"), and give one action: Try again. Service status opens the status page.
- Show a reference and the time in `.rw-system-meta` (mono) so support can find the logs. Never show stack traces.
- Never "Something went wrong" or "Oops". No humour on error pages.
- If a partial page can load, prefer an inline error in the failing region over this page.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
