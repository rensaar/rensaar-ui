# OfflinePage

The app can't start because there is no connection.

## Rules
- Only when the first load fails. Once the app is open, losing the connection shows the ConnectionBanner instead, and the page stays usable.
- `.rw-system` with the `wifi-off` icon tile (`.rw-empty-icon`) instead of an illustration, and "Offline" as the code.
- It retries by itself (after 2, 4, 8, then every 30 s) and reloads when the connection returns. Say when the next try is, in `.rw-system-meta` with `role="status"`. **Try again** retries at once.
- Never blame the person ("your connection is bad"). Say what is needed and what will happen.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
