# SiteWords

The words of the site components (ShapeList, ShapeDetails, ImportSummary, the fixes, the map's own words): their default English, in whole sentences with named slots.

## Who owns the words
- **The app owns the words it shows.** Its catalog, voice check and domain expert decide them. Every site component takes a `labels` prop, as FilterBuilder and ThemeSwitch do, with one entry per key below.
- **The design system owns the defaults and their shape.** The words here are the library's defaults, not examples: the library ships exactly these. An app that changes a word in its catalog sends the change back here, so the cards follow the domain's terms.
- **Change a word here first** when the change is about tone or structure rather than the domain.

## The form of a message
- **Whole sentences, never pieces.** No message is built by joining English fragments.
- **Named slots** take the figures: `{gap}`, `{limit}`, `{name}`.
  - Counts stay numbers, so the catalog chooses the plural.
  - Lengths and areas arrive already formatted ("140 m", "1.6 ha"), by the map units rule in the brand book.
  - The app may pass its own formatter for another language.
- **The defaults are written in ICU MessageFormat**, so any catalog can take them as they are.
  - In the library, a `labels` entry is a string for fixed words, or a function of its slots for sentences, so the app can call its own catalog.
  - Missing entries fall back to these defaults.
- **A title and a sentence are two keys** (`.title`, `.body`). Bold lead-ins are the component's styling, never markup in a message.
- **Lists of names** ("2 open defects, 1 match to answer and 1 obstacle without a height") are joined by the catalog's list format (`Intl.ListFormat`), never by the component.

## Tables
### ImportSummary and Confirm
| Key | Default English | Slots |
|---|---|---|
| `summary.blocker.outOfDate` | The site changed after this import began | — |
| `summary.blocker.noPlot` | No plot marked yet | — |
| `summary.blocker.openDefect` | {n, plural, one {# open defect} other {# open defects}} | n |
| `summary.blocker.unansweredMatch` | {n, plural, one {# match to answer} other {# matches to answer}} | n |
| `summary.blocker.noType` | {n, plural, one {# obstacle without a type} other {# obstacles without a type}} | n |
| `summary.blocker.noHeight` | {n, plural, one {# obstacle without a height} other {# obstacles without a height}} | n |
| `summary.blockers.none` | Nothing stops the confirmation | — |
| `summary.notice.removed` | {n, plural, one {# plot or obstacle will be removed from the site} other {# plots or obstacles will be removed from the site}} | n |
| `summary.notice.removed.action` | Show on the map | — |
| `summary.notice.splitPlot` | {n, plural, one {# piece of a split plot is not marked} other {# pieces of split plots are not marked}} | n |
| `summary.notice.lineToCheck` | {n, plural, one {# transmission line to check} other {# transmission lines to check}} | n |
| `summary.notice.joinedPlot` | {n, plural, one {# joined plot not accepted, so left out} other {# joined plots not accepted, so left out}} | n |
| `summary.notice.unmarked` | {n, plural, one {# shape not marked, so left out} other {# shapes not marked, so left out}} | n |
| `summary.head.blockers / .notices` | Before you confirm / Good to know | — |
| `summary.hidden` | {n, plural, one {# item in the file is not shown} other {# items in the file are not shown}} | n |
| `confirm.blocked.title` | {n, plural, one {Resolve # thing before you confirm} other {Resolve # things before you confirm}} | n |
| `confirm.blocked.body` | {list}. When you confirm, {unmarked, plural, one {# shape not marked} other {# shapes not marked}} will be left out. | list (the blocker lines joined by the catalog’s list format), unmarked |
| `confirm.leftOut` | {n, plural, one {# shape not marked will be left out.} other {# shapes not marked will be left out.}} | n (a sentence of its own, in the confirm dialog after confirmImport.body and before confirm.removed) |
| `confirm.removed` | {n, plural, one {# plot or obstacle of the current site will be removed.} other {# plots or obstacles of the current site will be removed.}} | n (a sentence of its own, after confirm.blocked.body or the confirm dialog’s left-out line) |
| `confirm.outOfDate.title / .body / .action` | This import can’t be confirmed / The site changed after it began. Import the file again to review it against the current site. / Import again | — |

### ShapeList filters (key `filter.<filter>.chip / .found / .empty / .match`)
| Filter | Chip or button | Found | Empty | In "No {x} match “{text}”" |
|---|---|---|---|---|
| `all` | All | {n, plural, one {# shape} other {# shapes}} | No shapes in this file | shapes |
| `notMarked` | Not marked | {n, plural, one {# shape not marked} other {# shapes not marked}} | Every shape is marked | shapes not marked |
| `plots` | Plots | {n, plural, one {# plot} other {# plots}} | No plots yet | plots |
| `obstacles` | Obstacles | {n, plural, one {# obstacle} other {# obstacles}} | No obstacles yet | obstacles |
| `leftOut` | Left out | {n, plural, one {# shape left out} other {# shapes left out}} | Nothing left out | shapes left out |
| `toResolve` | To resolve | {n, plural, one {# shape to resolve} other {# shapes to resolve}} | Nothing left to resolve | shapes to resolve |
| `openDefect` | Open defects | {n, plural, one {# shape with an open defect} other {# shapes with an open defect}} | No open defects | shapes with an open defect |
| `unansweredMatch` | Matches to answer | {n, plural, one {# match to answer} other {# matches to answer}} | No matches to answer | matches to answer |
| `noType` | No type | {n, plural, one {# obstacle without a type} other {# obstacles without a type}} | Every obstacle has a type | obstacles without a type |
| `noHeight` | No height | {n, plural, one {# obstacle without a height} other {# obstacles without a height}} | Every obstacle has a height | obstacles without a height |
| `splitPlot` | Split plots | {n, plural, one {# piece of a split plot not marked} other {# pieces of split plots not marked}} | No pieces of split plots left to mark | pieces of split plots |
| `lineToCheck` | Lines to check | {n, plural, one {# transmission line to check} other {# transmission lines to check}} | No lines to check | lines to check |
| `joinedPlot` | Joined plots | {n, plural, one {# joined plot not accepted} other {# joined plots not accepted}} | No joined plots to check | joined plots |

### ShapeDetails and the fixes
| Key | Default English | Slots |
|---|---|---|
| `details.none.title / .body` | Nothing selected / Select a shape on the map or in the list to see its details. | — |
| `details.use / .plot / .obstacle / .leaveOut` | Use / Plot / Obstacle / Leave out | — |
| `details.notMarked` | Not marked: it is left out when you confirm. | — |
| `details.onlyLeaveOut` | Only Leave out is possible while this defect is open. | — |
| `details.areaInFile / .forInformation` | Area in the file / for information | — |
| `details.overlaps / .noStop` | Overlaps / doesn’t stop confirming | — |
| `details.name` | Name | — |
| `details.mixed` | Mixed | — |
| `details.markOff.pointNotPlot` | A point cannot be a plot. | — |
| `details.markOff.joinedPointsPlotOnly` | Joined points can only be a plot. | — |
| `details.head` | {folder} · {kind} · {size} | folder, kind, size (none for a point: “{folder} · point”) |
| `details.kind.area / .line / .point` | area / line / point | — |
| `details.lineParts` | {parts, plural, one {line} other {line in # parts}} · {length} | parts, length |
| `details.typeCleared` | Changed from {from}. {cleared} no longer {count, plural, one {applies} other {apply}}, so {count, plural, one {it was} other {they were}} cleared. | from, cleared (the catalog’s list of field names), count |
| `fix.openBoundary.title / .body` | The boundary is open. / Its ends are {gap} apart, more than the {limit} that closes by itself. | gap, limit |
| `fix.openBoundary.action` | Close with a straight line | — |
| `fix.crossing.title / .body` | The boundary crosses itself. / The loop is {area}, more than the {limit} that is removed by itself. | area, limit |
| `fix.crossing.keep` | Keep part {part} · {area} | part, area |
| `fix.repairDone.gap / .loop / .hole` | Repaired: a {gap} gap was closed. / Repaired: a {area} loop was removed where the boundary crossed itself. / Repaired: a hole that crossed the outer edge was cut at the edge. | gap, area |
| `fix.repairDone.undo` | Undo repair | — |
| `fix.proposedMatch.title / .body` | Proposed: {name}, corrected. / It overlaps the current {name} by {overlap}. Confirm, choose another, or mark it as new. | name, overlap |
| `fix.choosingMatch.status / .body` | Choose the shape that replaces {name} / Click or tap a shape on the map, or pick a row in the list. Each shows how much it overlaps {name} now. | name |
| `fix.proposedMatch.bodyDistance` | It lies within {distance} of the current {name}. Confirm, choose another, or mark it as new. | distance (“3.2 m”), name |
| `fix.choosingMatch.bodyDistance` | Click or tap a shape on the map, or pick a row in the list. Each shows its largest distance from {name} now. | name |
| `fix.joinedPlot.title / .body` | Check this plot. / It joins {first} to {last} in file order, and closes from {last} back to {first} ({closing}). The points stay in the draft as uploaded. | first, last, closing |
| `fix.other.tooFewCorners` | Too few corners. / Its boundary has fewer than 3 corners that are not on 1 line, so it encloses no area. Leave the shape out, or fix it in the file and import it again. | — |
| `fix.other.holeCannotBeCut` | A hole cannot be cut. / A hole crosses the outer edge. Cutting it would divide the land into parts, leave the hole wholly outside the land, or remove the whole area. Leave the shape out, or fix it in the file and import it again. | — |
| `fix.other.loopInAHole` | A hole cannot be repaired. / Its edge crosses itself with a loop over {limit}. Leave the shape out, or fix it in the file and import it again. | limit (“1 m²”) |
| `fix.other.loopInAHole.noArea` | A hole cannot be repaired. / Its edge encloses no area, so it cannot be cut out of the land. Leave the shape out, or fix it in the file and import it again. | — |
| `fix.other.unknown` | This shape can’t be used. / It has a defect that can’t be fixed here. Leave it out, or fix it in the file and import it again. | — |
| `fix.voltageNotKnown` | {name}: voltage not known. / It takes the largest AC setback in the table until you give the voltage. | name |


- **Overlap or distance.** A plot, or an obstacle drawn as an area, is matched by overlap (`fix.proposedMatch.body`, `fix.choosingMatch.body`). An obstacle drawn as a line or a point is matched by distance, up to 10 m (Q39): use the `…Distance` keys. The API says which, by giving an overlap or a distance with the match. A distance is the largest distance between the 2 shapes, as a length with 1 decimal ("3.2 m"). It goes where the percentage goes: in the proposal's sentence and in the hover tag, "Line 0412 · 3.2 m".
- **Loop in a hole has 2 wordings (Q51).** When the API sends a loop limit, the hole's edge crosses itself with a loop over it: use `fix.other.loopInAHole` with `{limit}`. When it sends none, the hole's edge encloses no area: use `fix.other.loopInAHole.noArea`. The app chooses by whether the limit is there, never by working the case out itself.
- **A mark the shape can't have.** When the API's `marks` leaves out Plot or Obstacle, that option in Use stays shown and disabled, and a help line under the switch gives the reason, tied to it with `aria-describedby`: `details.markOff.pointNotPlot` (A27) or `details.markOff.joinedPointsPlotOnly` (Q29). The reason comes from the API with `marks`, as A38's reasons come with candidates; the library never works it out from the geometry. A shape that can only be left out uses OtherDefect instead.
### Site page, upload and confirming
The land-file problems show in a danger alert under the dropzone (FileUpload), with the dropzone back at rest so another file can be chosen. Each title is a fragment, as a dialog or alert title may be; each body says what to do. The API's rejections map to keys: `land-file-unreadable` → `unreadable`, `land-file-no-shape` → `noShapes`, `land-file-too-large` → `tooLarge`, `land-file-too-large-unpacked` → `tooLargeUnpacked` (a KMZ of the limit or less that holds over 1,000 entries, unpacks to over 200 MB or unpacks to over 100 times its size), `land-file-has-entities` → `hasEntities`, `land-file-wrong-positions` → `wrongPositions`. The app maps codes to keys and never works out a rejection itself, from the file's size or anything else.

| Key | Default English | Slots |
|---|---|---|
| `confirmImport.title` | Confirm this import? | — |
| `confirmImport.body` | Confirming makes revision {revision} of the site from {file}. | revision (a number), file |
| `confirmImport.revisionNote` | A revision never changes. Importing a file, or editing names and facts, makes the next one. | — |
| `confirmImport.cancel / .confirm` | Cancel / Confirm import | — |
| `confirmImport.close` | Close | — (the name of the dialog’s close button) |
| `noSite.title` | No site yet | — |
| `noSite.body` | The site is the land this project can use: its plots and the obstacles on them. Import a land file to check its shapes on a map before you confirm them. | — |
| `upload.action / .drag` | Upload a file / or drag and drop | — |
| `upload.help` | KML or KMZ land file, up to {limit} | limit (“25 MB”) |
| `upload.over / .wrongType` | Drop to upload / KML or KMZ only | — |
| `fileProblem.unreadable.title / .body` | This file cannot be read / It may be damaged, or it may not be a KML or KMZ file. Export the land file again as KML or KMZ, then upload it. | — |
| `fileProblem.noShapes.title / .body` | No shapes found in this file / A land file needs at least 1 area, line or point. Export the land file again with its shapes, then upload it. | — |
| `fileProblem.tooLarge.title / .body` | This file is over {limit} / Choose a KML or KMZ file of {limit} or less. | limit (“25 MB”) |
| `fileProblem.tooLargeUnpacked.title / .body` | This file holds too much once unpacked / A KMZ file is unpacked before it is read, and this one holds too many entries or too much data. Remove what is not part of the land, or split it into smaller files, then upload them. | — |
| `fileProblem.hasEntities.title / .body` | This KML file holds a document type declaration / It is not accepted, because it can refer to other files. Export the land file again as KML without it, then upload it. | — |
| `fileProblem.wrongPositions.title / .body` | The positions in this file are not longitude and latitude / Land files need positions in degrees of longitude and latitude, in WGS 84. Export the land file again as KML or KMZ in WGS 84, then upload it. | — |

### Changes view, legend and review bar
| Key | Default English | Slots |
|---|---|---|
| `map.show` | Show | — |
| `map.view.use / .changes` | Use / Changes | — |
| `map.change.added` | {name}, new | name |
| `map.change.removed` | {name}, removed | name |
| `map.change.corrected` | {name}, corrected | name |
| `map.change.match` | {name}? | name |
| `legend.changes` | Changes | — |
| `legend.unchanged / .added / .corrected / .removed / .match` | Unchanged / Added / Corrected / Removed / Match to answer | — |
| `review.toResolve` | {count} to resolve | count (a number) |
| `review.more` | More | — |
| `summary.label` | Import summary | — |

### SiteSummary and SiteRevisions
These keys name the words the SiteSummary card already shows. `site.*` and `revisions.*` key names are set here; a library name that differs follows these.

| Key | Default English | Slots |
|---|---|---|
| `site.tab / revisions.tab` | Site / Revisions | — |
| `site.section.site / .plots / .obstacles` | Site / Plots / Obstacles | — |
| `site.area` | Site area | — |
| `site.area.note` | Shared land counted once; the plots add up to {area} | area |
| `site.outerEdge` | Outer edge | — |
| `site.plots / site.obstacles` | Plots / Obstacles | — |
| `site.preview.title` | Buildable-area preview | — |
| `site.preview.switch` | Show the buildable-area preview on the map | — |
| `site.preview.body` | with the default setbacks. A preview, not a design. | — (follows the area figure) |
| `site.plot.perimeter` | Perimeter {length} | length |
| `site.plot.holes` | {n, plural, one {# hole} other {# holes}} | n |
| `site.plot.overlaps` | Overlaps {name} · {area} | name, area |
| `site.obstacle.height` | Height {height} | height |
| `site.selected.plot / .obstacle` | Selected plot / Selected obstacle | — |
| `site.selected.from` | {kind} · from {folder} | kind (“Plot”, “Obstacle”), folder |
| `site.selected.clear` | Clear selection | — |
| `site.show / site.show.label` | Show / Show {name} | name |
| `site.editFacts` | Edit names and facts | — |
| `site.voltage.title / .body` | {name}: voltage not known. / It takes the largest AC setback in the table until you give the voltage. | name |
| `site.record.area / .length / .perimeter / .holes / .overlaps` | Area / Length / Perimeter / Holes / Overlaps | — |
| `site.record.type / .height / .width / .voltage / .current / .setback` | Type / Height / Width / Voltage / Current / Setback | — |
| `site.record.none / .notKnown` | None / Not known | — |
| `site.record.setbackDefault` | Default for {what} | what (“a building”, “132 kV”) |
| `revisions.label` | Site revisions | — |
| `revisions.title` | Revision {number} | number |
| `revisions.current` | Current | — |
| `revisions.download / .downloadTip` | Download {file}, the original file of revision {number} / Download the original file | file, number |
| `revisions.edited` | Edited from revision {number} | number |
| `revisions.noFile` | No file | — |
| `revisions.accuracy / .surveyed / .accuracySurveyed` | Accuracy {accuracy} / Surveyed {date} / Accuracy {accuracy} · surveyed {date} | accuracy (“±0.5 m”), date |
| `revisions.note` | A revision never changes. Importing a file, or editing names and facts, makes the next one. | — |

### Map, sheet and announcements
| Key | Default English | Slots |
|---|---|---|
| `map.imagery.loading` | Loading imagery… | — |
| `map.imagery.failed / .retry / .dismiss` | Imagery didn’t load. Shapes are on a plain ground. / Try again / Dismiss | — |
| `map.noMap.title / .body` | This browser can’t show the map / Every shape is in the list. You can mark, fix and confirm from there. (Site page: The site’s figures and revisions are in the panel.) | — |
| `map.label` | Site map, {n, plural, one {# shape} other {# shapes}}{selected, select, none {} other {, {selected} selected}} | n, selected |
| `map.scale` | {scale}, choose a scale | scale (“1 : 2,500”) |
| `map.inView` | {shown} of {total} shapes in view | shown, total |
| `sheet.taller / .shorter` | Make the panel taller / Make the panel shorter | — |
| `review.back` | Back to the project. The draft is kept | — |
| `announce.marked` | {n, plural, one {{name} marked as {use}.} other {# shapes marked as {use}.}} {left, plural, one {# not marked.} other {# not marked.}} | n, name, use, left |
