# ConnectionBanner

Losing the connection while the app is open.

## Rules
- A full-width `.rw-alert--warning` with `.rw-conn`, directly under the top bar, pushing the page down (never over the canvas toolbar). It appears 2 s after the connection drops, so a blip shows nothing.
- Say what still works and what doesn't. Only promise that changes will save later if the app really keeps them; otherwise say they won't save.
- If changes failed to save, switch to `.rw-alert--danger` with a count and `role="alert"`, and keep it until they are saved or the person leaves.
- When the connection is back, the banner goes and an inverse toast confirms it ("Back online. Your changes are saved."), once.
- Retrying: after 2, 4, 8, then every 30 s, shown in `.rw-conn-meta` (hidden on phones); **Retry now** retries at once.
- If the app never loaded, show OfflinePage instead.
