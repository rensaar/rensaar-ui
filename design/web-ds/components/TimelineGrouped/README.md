# TimelineGrouped

Timeline with a heading per day (`grouped`). Additive to Timeline; ungrouped stays the default.

## Rules
- `.rw-tl-day` headings: `font-size-xs`, medium, `color-text-muted`, sentence case: "Today", "Yesterday", then "12 Dec 2026" (weekday for the last 7 days is fine: "Monday"). In the person's time zone.
- Headings stick to the top of a scrolling feed (`position: sticky`, on the feed's background) and are real headings (`h3` or the level that fits the page).
- Under a heading, times show only the time ("11:20"); the line between dots breaks at each heading.
