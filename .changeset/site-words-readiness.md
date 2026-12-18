---
"@rensaar/tokens": patch
"@rensaar/ui": major
---

Design system 3.40: the app owns the site components' words, and the API says
what stops a confirmation.

**Breaking**

- `ImportSummary` takes the app's `readiness` (blockers and notices, each
  `{ kind, count }`) and works none of it out. `importTotals`, `ImportTotals`
  and `ImportBlocker` are gone. Blockers follow the card's order; "out of date"
  stands alone and, with `blocked`, offers Import again (`onImportAgain`). The
  overlap line is gone. `compact` folds Good to know and Not shown for the
  shapes panel.
- `ShapeFilter` is now All, Not marked, Plots, Obstacles, Left out, To resolve
  (`"to-resolve"`, was `"problem"`) and one narrower filter for each blocker or
  notice kind with shapes. `"defect"`, `"match"`, `"facts"`, `"joined"` and
  `"overlap"` are gone. `ShapeList` takes `readiness` for To resolve's count,
  and `filteredIds`: the shapes the app's API finds for To resolve or a
  narrower filter. Until they come, placeholder rows show.
- `RepairDone` takes `repair` (a gap, a loop or a hole) and words it; your own
  sentence still goes in `children`, now whole, with "Repaired:".
- `SiteMap` has no `label`: its name comes from `map.label`, and says how many
  are selected rather than which.

**New**

- `labels` on `ImportSummary`, `ShapeList`, `ShapeDetails`, each fix,
  `SiteMap` and `ReviewLayout`: the app's words in place of the defaults.
  `SITE_WORDS` holds the defaults of the SiteWords card, and `SiteWords` and
  `SiteLabels` are their types. `ReviewBar`'s `backLabel` is now optional.
- `OtherDefect`, for a defect that can only be left out, with its `reason`
  (and, for a loop in a hole, the `limit` it names);
  `ShapeDetails` takes `onlyLeaveOut` while it is open.
- `ShapeGeometry` takes a `MultiLineString`: each part is drawn, with one
  label and one marker on the longest part, the length of every part, and
  "line in 3 parts" in the details.
- `SITE_WORDS` also holds the words of the confirm-import dialog, the no-site
  page, the land-file upload and its problems, for the app's own dialog, empty
  state and `FileUpload`.
- `Readiness`, `BlockerKind`, `NoticeKind` and `NarrowFilter` types.
  `MapScaleControls` takes `scaleLabel`.
