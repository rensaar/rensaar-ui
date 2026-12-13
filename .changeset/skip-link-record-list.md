---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

Design system 1.10 (rensaar-ui#6).

- `AppShell` starts with a skip link: hidden until a keyboard reaches it, then top left on the ground at `shadow-md` with the accent focus ring. It moves focus to `AppShellBody`, which now has `id="main"` and `tabIndex={-1}` and takes focus without a ring. New props: `skipLinkLabel` (default "Skip to content") and `mainId` (default "main").
- New `RecordList`, `RecordListItem`, `RecordLink` and `RecordSelect` (also from `@rensaar/ui/record-list`): an app's main collection on a phone, each record two lines on the table's hairlines (name and key figure; a muted caption and the status tag), the whole row opening the record. Use it below 600px and the same records as a `Table` from tablet up.
- `@rensaar/tokens` records design system 1.10 (artifact 1797157593-9938) in its imported snapshot; no token changed.
