---
"@rensaar/ui": minor
---

Built from design system 3.42 (no token changed since 3.40), with the work
deferred from #77. Nothing breaks: each new key's default is the card's words.

**Fixed**

- `ImportSummary` no longer passes its words function to a row's button, so
  React logs no error for a blocker or notice with shapes (#79).
- While picking, a `ShapeList` row shows a shape's name once: the name is left
  out of the row's tag. The map's tag keeps it.
- The Changes view legend counts only marked shapes as Unchanged.
- `SiteMap` shows a selected shape's name once, on its tag, and hides its map
  label. A plot's or obstacle's label keeps off the smaller areas inside it.
- `SiteRevisions` no longer says "Designs keep the revision they were made
  from."

**New**

- `ShapeDetails` takes `marks`, the marks a shape may have (`ShapeMark[]`, the
  API's `marks`), and turns off each one that is missing, still shown.
  `markOff` gives the API's reason (`ShapeMarkOff`), which shows under Use,
  tied to the option with `aria-describedby`; without it there is no help
  line. `marks={[]}` leaves only Leave out. `onlyLeaveOut` still works and is
  deprecated; it is removed in the next major version.
- `ShapeDetails`'s head shows every shape's folder, kind and size, marked or
  not: "Survey 2019 · area · 4.6 ha", "Trees · point".
- `ProposedMatch` takes `distance`, in metres, for a line or a point matched
  by distance: "It lies within 3.2 m of the current 132 kV line." `ChoosingMatch`
  takes `by="distance"`.
- Zoom to selection and `zoomTo(ids)` fit what is drawn, with a wider margin
  (space-6 more on every side), keep clear of the zoom and the Legend button on
  a narrow map, and never come closer than 1 : 500. Fit the site is unchanged.
- `FileUpload`'s drop zone turns danger only while a file of another type is
  over it. After a wrong drop it rests again, with a danger alert below it;
  `rejected` gives the app's own title and body, and the alert goes when the
  next file is chosen.
- `SiteSummary`, `SiteRevisions` and `ReviewBar` take `labels`.
- New `SiteWords` keys, named as the SiteWords card names them: `map.show`,
  `map.view.*`, `map.change.*` and `legend.*` for the Changes view;
  `review.toResolve`, `review.more`, `summary.label`, `details.name`,
  `details.mixed`, `details.markOff.*`, `details.head`, `details.kind.*`,
  `fix.proposedMatch.bodyDistance`, `fix.choosingMatch.bodyDistance`;
  `site.*` for `SiteSummary`; and `revisions.*` for `SiteRevisions`.
