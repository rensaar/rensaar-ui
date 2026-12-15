# NotificationCentre

Everything that happened while people were away: finished jobs, mentions, invitations and billing.

## Anatomy
The bell in the top bar (`.rw-bell` with a `.rw-count--brand` badge, hidden at zero, "9+" above nine) opens `.rw-notifs`: a header with "Mark all as read" and settings → tabs (All, Mentions, Jobs) → items grouped by day → a footer link.

## Rules
- An item is an icon or avatar, one or two lines of text with the object in `<b>`, a relative time, and at most one action button. The whole item opens its object.
- Unread items have a `color-brand` dot at the left edge. Opening an item marks it read; "Mark all as read" never deletes.
- Jobs arrive here when they finish (see JobProgress), whether or not people are still in the editor.
- The bell's accessible name carries the count ("Notifications, 3 unread"). New items announce politely and never steal focus.
- Empty: "You're all caught up" with the bell icon, no illustration.
- Desktop: a popover at `notifications-width` under the bell. On phones it's a full-screen sheet.
