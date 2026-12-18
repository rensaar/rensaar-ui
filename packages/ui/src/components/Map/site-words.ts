import { formatCount } from "./count.ts";

/**
 * The words of the site components, one entry per key of the design system's
 * SiteWords card. A fixed word is a string; a sentence with figures is a
 * function of its named slots, so an app can call its own catalog. Counts come
 * as numbers, lengths and areas already formatted, and lists as arrays for the
 * catalog to join.
 */
export interface SiteWords {
  // ImportSummary and Confirm
  "summary.blocker.outOfDate": string;
  "summary.blocker.noPlot": string;
  "summary.blocker.openDefect": Count;
  "summary.blocker.unansweredMatch": Count;
  "summary.blocker.noType": Count;
  "summary.blocker.noHeight": Count;
  "summary.blockers.none": string;
  "summary.notice.removed": Count;
  "summary.notice.removed.action": string;
  "summary.notice.splitPlot": Count;
  "summary.notice.lineToCheck": Count;
  "summary.notice.joinedPlot": Count;
  "summary.notice.unmarked": Count;
  "summary.head.blockers": string;
  "summary.head.notices": string;
  "summary.hidden": Count;
  "confirm.blocked.title": Count;
  "confirm.blocked.body": (slots: {
    list: readonly string[];
    unmarked: number;
  }) => string;
  "confirm.leftOut": Count;
  "confirm.removed": Count;
  "confirm.outOfDate.title": string;
  "confirm.outOfDate.body": string;
  "confirm.outOfDate.action": string;

  // ShapeList filters
  "filter.all.chip": string;
  "filter.all.found": Count;
  "filter.all.empty": string;
  "filter.all.match": string;
  "filter.notMarked.chip": string;
  "filter.notMarked.found": Count;
  "filter.notMarked.empty": string;
  "filter.notMarked.match": string;
  "filter.plots.chip": string;
  "filter.plots.found": Count;
  "filter.plots.empty": string;
  "filter.plots.match": string;
  "filter.obstacles.chip": string;
  "filter.obstacles.found": Count;
  "filter.obstacles.empty": string;
  "filter.obstacles.match": string;
  "filter.leftOut.chip": string;
  "filter.leftOut.found": Count;
  "filter.leftOut.empty": string;
  "filter.leftOut.match": string;
  "filter.toResolve.chip": string;
  "filter.toResolve.found": Count;
  "filter.toResolve.empty": string;
  "filter.toResolve.match": string;
  "filter.openDefect.chip": string;
  "filter.openDefect.found": Count;
  "filter.openDefect.empty": string;
  "filter.openDefect.match": string;
  "filter.unansweredMatch.chip": string;
  "filter.unansweredMatch.found": Count;
  "filter.unansweredMatch.empty": string;
  "filter.unansweredMatch.match": string;
  "filter.noType.chip": string;
  "filter.noType.found": Count;
  "filter.noType.empty": string;
  "filter.noType.match": string;
  "filter.noHeight.chip": string;
  "filter.noHeight.found": Count;
  "filter.noHeight.empty": string;
  "filter.noHeight.match": string;
  "filter.splitPlot.chip": string;
  "filter.splitPlot.found": Count;
  "filter.splitPlot.empty": string;
  "filter.splitPlot.match": string;
  "filter.lineToCheck.chip": string;
  "filter.lineToCheck.found": Count;
  "filter.lineToCheck.empty": string;
  "filter.lineToCheck.match": string;
  "filter.joinedPlot.chip": string;
  "filter.joinedPlot.found": Count;
  "filter.joinedPlot.empty": string;
  "filter.joinedPlot.match": string;

  // ShapeDetails and the fixes
  "details.none.title": string;
  "details.none.body": string;
  "details.use": string;
  "details.plot": string;
  "details.obstacle": string;
  "details.leaveOut": string;
  "details.notMarked": string;
  "details.onlyLeaveOut": string;
  "details.areaInFile": string;
  "details.forInformation": string;
  "details.overlaps": string;
  "details.noStop": string;
  "details.lineParts": (slots: { parts: number; length: string }) => string;
  /** The head: "Survey 2019 · area · 4.6 ha". A point has no size. */
  "details.head": (slots: {
    folder?: string;
    kind: string;
    size?: string;
  }) => string;
  "details.kind.area": string;
  "details.kind.line": string;
  "details.kind.point": string;
  "details.typeCleared": (slots: {
    from: string;
    cleared: readonly string[];
    count: number;
  }) => string;
  "fix.openBoundary.title": string;
  "fix.openBoundary.body": (slots: { gap: string; limit: string }) => string;
  "fix.openBoundary.action": string;
  "fix.crossing.title": string;
  "fix.crossing.body": (slots: { area: string; limit: string }) => string;
  "fix.crossing.keep": (slots: { part: string; area: string }) => string;
  "fix.repairDone.gap": (slots: { gap: string }) => string;
  "fix.repairDone.loop": (slots: { area: string }) => string;
  "fix.repairDone.hole": string;
  "fix.repairDone.undo": string;
  "fix.proposedMatch.title": (slots: { name: string }) => string;
  "fix.proposedMatch.body": (slots: {
    name: string;
    overlap: string;
  }) => string;
  "fix.choosingMatch.status": (slots: { name: string }) => string;
  "fix.choosingMatch.body": (slots: { name: string }) => string;
  "fix.proposedMatch.bodyDistance": (slots: {
    name: string;
    distance: string;
  }) => string;
  "fix.choosingMatch.bodyDistance": (slots: { name: string }) => string;
  "fix.joinedPlot.title": string;
  "fix.joinedPlot.body": (slots: {
    first: string;
    last: string;
    closing: string;
  }) => string;
  "fix.other.tooFewCorners.title": string;
  "fix.other.tooFewCorners.body": string;
  "fix.other.holeCannotBeCut.title": string;
  "fix.other.holeCannotBeCut.body": string;
  "fix.other.loopInAHole.title": string;
  "fix.other.loopInAHole.body": (slots: { limit: string }) => string;
  "fix.other.loopInAHole.noArea.title": string;
  "fix.other.loopInAHole.noArea.body": string;
  "fix.other.unknown.title": string;
  "fix.other.unknown.body": string;
  "fix.voltageNotKnown.title": (slots: { name: string }) => string;
  "fix.voltageNotKnown.body": string;
  // Site page, upload and confirming
  "confirmImport.title": string;
  "confirmImport.body": (slots: { revision: number; file: string }) => string;
  "confirmImport.revisionNote": string;
  "confirmImport.cancel": string;
  "confirmImport.confirm": string;
  "confirmImport.close": string;
  "noSite.title": string;
  "noSite.body": string;
  "upload.action": string;
  "upload.drag": string;
  "upload.help": (slots: { limit: string }) => string;
  "upload.over": string;
  "upload.wrongType": string;
  "fileProblem.unreadable.title": string;
  "fileProblem.unreadable.body": string;
  "fileProblem.noShapes.title": string;
  "fileProblem.noShapes.body": string;
  "fileProblem.tooLarge.title": (slots: { limit: string }) => string;
  "fileProblem.tooLarge.body": (slots: { limit: string }) => string;
  "fileProblem.tooLargeUnpacked.title": string;
  "fileProblem.tooLargeUnpacked.body": string;
  "fileProblem.hasEntities.title": string;
  "fileProblem.hasEntities.body": string;
  "fileProblem.wrongPositions.title": string;
  "fileProblem.wrongPositions.body": string;

  // Map, sheet and announcements
  "map.imagery.loading": string;
  "map.imagery.failed": string;
  "map.imagery.retry": string;
  "map.imagery.dismiss": string;
  "map.noMap.title": string;
  "map.noMap.body": string;
  "map.label": (slots: { n: number; selected?: number }) => string;
  "map.scale": (slots: { scale: string }) => string;
  "map.inView": (slots: { shown: number; total: number }) => string;
  "sheet.taller": string;
  "sheet.shorter": string;
  "review.back": string;
  "announce.marked": (slots: {
    n: number;
    name: string;
    use: string;
    left: number;
  }) => string;

  // Not in the SiteWords card yet. Each default is what the component showed
  // before it had a key, so an app can give every word in its own language.

  // SiteMap's Changes view
  "map.show": string;
  "map.view.use": string;
  "map.view.changes": string;
  "map.change.added": Named;
  "map.change.removed": Named;
  "map.change.corrected": Named;
  "map.change.match": Named;
  "legend.changes": string;
  "legend.unchanged": string;
  "legend.added": string;
  "legend.corrected": string;
  "legend.removed": string;
  "legend.match": string;
  // ReviewBar, ImportSummary and ShapeDetails
  "review.toResolve": (slots: { count: number }) => string;
  "review.more": string;
  "summary.label": string;
  "details.name": string;
  "details.mixed": string;
  "details.markOff.pointNotPlot": string;
  "details.markOff.joinedPointsPlotOnly": string;
  // SiteSummary
  "site.tab": string;
  "site.section.site": string;
  "site.section.plots": string;
  "site.section.obstacles": string;
  "site.area": string;
  "site.area.note": (slots: { area: string }) => string;
  "site.outerEdge": string;
  "site.plots": string;
  "site.obstacles": string;
  "site.preview.title": string;
  "site.preview.switch": string;
  "site.preview.body": string;
  "site.plot.perimeter": (slots: { length: string }) => string;
  "site.plot.holes": Count;
  "site.plot.overlaps": (slots: { name: string; area: string }) => string;
  "site.obstacle.height": (slots: { height: string }) => string;
  "site.voltage.title": Named;
  "site.voltage.body": (slots: { current: string }) => string;
  "site.show": string;
  "site.show.label": Named;
  "site.editFacts": string;
  "site.selected.plot": string;
  "site.selected.obstacle": string;
  "site.selected.from": (slots: { kind: string; folder: string }) => string;
  "site.selected.clear": string;
  "site.record.area": string;
  "site.record.perimeter": string;
  "site.record.holes": string;
  "site.record.none": string;
  "site.record.overlaps": string;
  "site.record.type": string;
  "site.record.length": string;
  "site.record.height": string;
  "site.record.width": string;
  "site.record.voltage": string;
  "site.record.notKnown": string;
  "site.record.current": string;
  "site.record.setback": string;
  "site.record.setbackDefault": (slots: { what: string }) => string;
  // SiteRevisions
  "revisions.tab": string;
  "revisions.label": string;
  "revisions.title": (slots: { number: number }) => string;
  "revisions.current": string;
  "revisions.downloadTip": string;
  "revisions.download": (slots: { file: string; number: number }) => string;
  "revisions.accuracy": (slots: { accuracy: string }) => string;
  "revisions.surveyed": (slots: { date: string }) => string;
  "revisions.accuracySurveyed": (slots: {
    accuracy: string;
    date: string;
  }) => string;
  "revisions.edited": (slots: { number: number }) => string;
  "revisions.noFile": string;
  "revisions.note": string;
}

type Count = (slots: { n: number }) => string;
type Named = (slots: { name: string }) => string;

/** The words an app passes: any of them, the rest stay the defaults. */
export type SiteLabels = Partial<SiteWords>;

const rules = new Intl.PluralRules("en");
const lists = new Intl.ListFormat("en-GB", {
  style: "long",
  type: "conjunction",
});

/** ICU's `{n, plural, one {…} other {…}}`, with `#` as the count. */
const plural = (n: number, one: string, other: string) =>
  (rules.select(n) === "one" ? one : other).replaceAll("#", formatCount(n));

const count =
  (one: string, other: string): Count =>
  ({ n }) =>
    plural(n, one, other);

/**
 * The library's English, exactly as the SiteWords card gives it, then the
 * words of the keys the card doesn't have yet.
 */
export const SITE_WORDS: SiteWords = {
  "summary.blocker.outOfDate": "The site changed after this import began",
  "summary.blocker.noPlot": "No plot marked yet",
  "summary.blocker.openDefect": count("# open defect", "# open defects"),
  "summary.blocker.unansweredMatch": count(
    "# match to answer",
    "# matches to answer",
  ),
  "summary.blocker.noType": count(
    "# obstacle without a type",
    "# obstacles without a type",
  ),
  "summary.blocker.noHeight": count(
    "# obstacle without a height",
    "# obstacles without a height",
  ),
  "summary.blockers.none": "Nothing stops the confirmation",
  "summary.notice.removed": count(
    "# plot or obstacle will be removed from the site",
    "# plots or obstacles will be removed from the site",
  ),
  "summary.notice.removed.action": "Show on the map",
  "summary.notice.splitPlot": count(
    "# piece of a split plot is not marked",
    "# pieces of split plots are not marked",
  ),
  "summary.notice.lineToCheck": count(
    "# transmission line to check",
    "# transmission lines to check",
  ),
  "summary.notice.joinedPlot": count(
    "# joined plot not accepted, so left out",
    "# joined plots not accepted, so left out",
  ),
  "summary.notice.unmarked": count(
    "# shape not marked, so left out",
    "# shapes not marked, so left out",
  ),
  "summary.head.blockers": "Before you confirm",
  "summary.head.notices": "Good to know",
  "summary.hidden": count(
    "# item in the file is not shown",
    "# items in the file are not shown",
  ),
  "confirm.blocked.title": count(
    "Resolve # thing before you confirm",
    "Resolve # things before you confirm",
  ),
  "confirm.blocked.body": ({ list, unmarked }) =>
    `${lists.format(list)}. When you confirm, ${plural(unmarked, "# shape not marked", "# shapes not marked")} will be left out.`,
  "confirm.leftOut": count(
    "# shape not marked will be left out.",
    "# shapes not marked will be left out.",
  ),
  "confirm.removed": count(
    "# plot or obstacle of the current site will be removed.",
    "# plots or obstacles of the current site will be removed.",
  ),
  "confirm.outOfDate.title": "This import can’t be confirmed",
  "confirm.outOfDate.body":
    "The site changed after it began. Import the file again to review it against the current site.",
  "confirm.outOfDate.action": "Import again",

  "filter.all.chip": "All",
  "filter.all.found": count("# shape", "# shapes"),
  "filter.all.empty": "No shapes in this file",
  "filter.all.match": "shapes",
  "filter.notMarked.chip": "Not marked",
  "filter.notMarked.found": count("# shape not marked", "# shapes not marked"),
  "filter.notMarked.empty": "Every shape is marked",
  "filter.notMarked.match": "shapes not marked",
  "filter.plots.chip": "Plots",
  "filter.plots.found": count("# plot", "# plots"),
  "filter.plots.empty": "No plots yet",
  "filter.plots.match": "plots",
  "filter.obstacles.chip": "Obstacles",
  "filter.obstacles.found": count("# obstacle", "# obstacles"),
  "filter.obstacles.empty": "No obstacles yet",
  "filter.obstacles.match": "obstacles",
  "filter.leftOut.chip": "Left out",
  "filter.leftOut.found": count("# shape left out", "# shapes left out"),
  "filter.leftOut.empty": "Nothing left out",
  "filter.leftOut.match": "shapes left out",
  "filter.toResolve.chip": "To resolve",
  "filter.toResolve.found": count("# shape to resolve", "# shapes to resolve"),
  "filter.toResolve.empty": "Nothing left to resolve",
  "filter.toResolve.match": "shapes to resolve",
  "filter.openDefect.chip": "Open defects",
  "filter.openDefect.found": count(
    "# shape with an open defect",
    "# shapes with an open defect",
  ),
  "filter.openDefect.empty": "No open defects",
  "filter.openDefect.match": "shapes with an open defect",
  "filter.unansweredMatch.chip": "Matches to answer",
  "filter.unansweredMatch.found": count(
    "# match to answer",
    "# matches to answer",
  ),
  "filter.unansweredMatch.empty": "No matches to answer",
  "filter.unansweredMatch.match": "matches to answer",
  "filter.noType.chip": "No type",
  "filter.noType.found": count(
    "# obstacle without a type",
    "# obstacles without a type",
  ),
  "filter.noType.empty": "Every obstacle has a type",
  "filter.noType.match": "obstacles without a type",
  "filter.noHeight.chip": "No height",
  "filter.noHeight.found": count(
    "# obstacle without a height",
    "# obstacles without a height",
  ),
  "filter.noHeight.empty": "Every obstacle has a height",
  "filter.noHeight.match": "obstacles without a height",
  "filter.splitPlot.chip": "Split plots",
  "filter.splitPlot.found": count(
    "# piece of a split plot not marked",
    "# pieces of split plots not marked",
  ),
  "filter.splitPlot.empty": "No pieces of split plots left to mark",
  "filter.splitPlot.match": "pieces of split plots",
  "filter.lineToCheck.chip": "Lines to check",
  "filter.lineToCheck.found": count(
    "# transmission line to check",
    "# transmission lines to check",
  ),
  "filter.lineToCheck.empty": "No lines to check",
  "filter.lineToCheck.match": "lines to check",
  "filter.joinedPlot.chip": "Joined plots",
  "filter.joinedPlot.found": count(
    "# joined plot not accepted",
    "# joined plots not accepted",
  ),
  "filter.joinedPlot.empty": "No joined plots to check",
  "filter.joinedPlot.match": "joined plots",

  "details.none.title": "Nothing selected",
  "details.none.body":
    "Select a shape on the map or in the list to see its details.",
  "details.use": "Use",
  "details.plot": "Plot",
  "details.obstacle": "Obstacle",
  "details.leaveOut": "Leave out",
  "details.notMarked": "Not marked: it is left out when you confirm.",
  "details.onlyLeaveOut":
    "Only Leave out is possible while this defect is open.",
  "details.areaInFile": "Area in the file",
  "details.forInformation": "for information",
  "details.overlaps": "Overlaps",
  "details.noStop": "doesn’t stop confirming",
  "details.head": ({ folder, kind, size }) =>
    [folder, kind, size].filter(Boolean).join(" · "),
  "details.kind.area": "area",
  "details.kind.line": "line",
  "details.kind.point": "point",
  "details.lineParts": ({ parts, length }) =>
    `${plural(parts, "line", "line in # parts")} · ${length}`,
  "details.typeCleared": ({ from, cleared, count: n }) =>
    `Changed from ${from}. ${lists.format(cleared)} no longer ${plural(n, "applies", "apply")}, so ${plural(n, "it was", "they were")} cleared.`,
  "fix.openBoundary.title": "The boundary is open.",
  "fix.openBoundary.body": ({ gap, limit }) =>
    `Its ends are ${gap} apart, more than the ${limit} that closes by itself.`,
  "fix.openBoundary.action": "Close with a straight line",
  "fix.crossing.title": "The boundary crosses itself.",
  "fix.crossing.body": ({ area, limit }) =>
    `The loop is ${area}, more than the ${limit} that is removed by itself.`,
  "fix.crossing.keep": ({ part, area }) => `Keep part ${part} · ${area}`,
  "fix.repairDone.gap": ({ gap }) => `Repaired: a ${gap} gap was closed.`,
  "fix.repairDone.loop": ({ area }) =>
    `Repaired: a ${area} loop was removed where the boundary crossed itself.`,
  "fix.repairDone.hole":
    "Repaired: a hole that crossed the outer edge was cut at the edge.",
  "fix.repairDone.undo": "Undo repair",
  "fix.proposedMatch.title": ({ name }) => `Proposed: ${name}, corrected.`,
  "fix.proposedMatch.body": ({ name, overlap }) =>
    `It overlaps the current ${name} by ${overlap}. Confirm, choose another, or mark it as new.`,
  "fix.choosingMatch.status": ({ name }) =>
    `Choose the shape that replaces ${name}`,
  "fix.choosingMatch.body": ({ name }) =>
    `Click or tap a shape on the map, or pick a row in the list. Each shows how much it overlaps ${name} now.`,
  "fix.proposedMatch.bodyDistance": ({ name, distance }) =>
    `It lies within ${distance} of the current ${name}. Confirm, choose another, or mark it as new.`,
  "fix.choosingMatch.bodyDistance": ({ name }) =>
    `Click or tap a shape on the map, or pick a row in the list. Each shows its largest distance from ${name} now.`,
  "fix.joinedPlot.title": "Check this plot.",
  "fix.joinedPlot.body": ({ first, last, closing }) =>
    `It joins ${first} to ${last} in file order, and closes from ${last} back to ${first} (${closing}). The points stay in the draft as uploaded.`,
  "fix.other.tooFewCorners.title": "Too few corners.",
  "fix.other.tooFewCorners.body":
    "Its boundary has fewer than 3 corners that are not on 1 line, so it encloses no area. Leave the shape out, or fix it in the file and import it again.",
  "fix.other.holeCannotBeCut.title": "A hole cannot be cut.",
  "fix.other.holeCannotBeCut.body":
    "A hole crosses the outer edge. Cutting it would divide the land into parts, leave the hole wholly outside the land, or remove the whole area. Leave the shape out, or fix it in the file and import it again.",
  "fix.other.loopInAHole.title": "A hole cannot be repaired.",
  "fix.other.loopInAHole.body": ({ limit }) =>
    `Its edge crosses itself with a loop over ${limit}. Leave the shape out, or fix it in the file and import it again.`,
  "fix.other.loopInAHole.noArea.title": "A hole cannot be repaired.",
  "fix.other.loopInAHole.noArea.body":
    "Its edge encloses no area, so it cannot be cut out of the land. Leave the shape out, or fix it in the file and import it again.",
  "fix.other.unknown.title": "This shape can’t be used.",
  "fix.other.unknown.body":
    "It has a defect that can’t be fixed here. Leave it out, or fix it in the file and import it again.",
  "fix.voltageNotKnown.title": ({ name }) => `${name}: voltage not known.`,
  "fix.voltageNotKnown.body":
    "It takes the largest AC setback in the table until you give the voltage.",
  "confirmImport.title": "Confirm this import?",
  "confirmImport.body": ({ revision, file }) =>
    `Confirming makes revision ${String(revision)} of the site from ${file}.`,
  "confirmImport.revisionNote":
    "A revision never changes. Importing a file, or editing names and facts, makes the next one.",
  "confirmImport.cancel": "Cancel",
  "confirmImport.confirm": "Confirm import",
  "confirmImport.close": "Close",
  "noSite.title": "No site yet",
  "noSite.body":
    "The site is the land this project can use: its plots and the obstacles on them. Import a land file to check its shapes on a map before you confirm them.",
  "upload.action": "Upload a file",
  "upload.drag": "or drag and drop",
  "upload.help": ({ limit }) => `KML or KMZ land file, up to ${limit}`,
  "upload.over": "Drop to upload",
  "upload.wrongType": "KML or KMZ only",
  "fileProblem.unreadable.title": "This file cannot be read",
  "fileProblem.unreadable.body":
    "It may be damaged, or it may not be a KML or KMZ file. Export the land file again as KML or KMZ, then upload it.",
  "fileProblem.noShapes.title": "No shapes found in this file",
  "fileProblem.noShapes.body":
    "A land file needs at least 1 area, line or point. Export the land file again with its shapes, then upload it.",
  "fileProblem.tooLarge.title": ({ limit }) => `This file is over ${limit}`,
  "fileProblem.tooLarge.body": ({ limit }) =>
    `Choose a KML or KMZ file of ${limit} or less.`,
  "fileProblem.tooLargeUnpacked.title":
    "This file holds too much once unpacked",
  "fileProblem.tooLargeUnpacked.body":
    "A KMZ file is unpacked before it is read, and this one holds too many entries or too much data. Remove what is not part of the land, or split it into smaller files, then upload them.",
  "fileProblem.hasEntities.title":
    "This KML file holds a document type declaration",
  "fileProblem.hasEntities.body":
    "It is not accepted, because it can refer to other files. Export the land file again as KML without it, then upload it.",
  "fileProblem.wrongPositions.title":
    "The positions in this file are not longitude and latitude",
  "fileProblem.wrongPositions.body":
    "Land files need positions in degrees of longitude and latitude, in WGS 84. Export the land file again as KML or KMZ in WGS 84, then upload it.",

  "map.imagery.loading": "Loading imagery…",
  "map.imagery.failed": "Imagery didn’t load. Shapes are on a plain ground.",
  "map.imagery.retry": "Try again",
  "map.imagery.dismiss": "Dismiss",
  "map.noMap.title": "This browser can’t show the map",
  "map.noMap.body":
    "Every shape is in the list. You can mark, fix and confirm from there.",
  "map.label": ({ n, selected }) =>
    `Site map, ${plural(n, "# shape", "# shapes")}${selected === undefined ? "" : `, ${formatCount(selected)} selected`}`,
  "map.scale": ({ scale }) => `${scale}, choose a scale`,
  "map.inView": ({ shown, total }) =>
    `${formatCount(shown)} of ${formatCount(total)} shapes in view`,
  "sheet.taller": "Make the panel taller",
  "sheet.shorter": "Make the panel shorter",
  "review.back": "Back to the project. The draft is kept",
  "announce.marked": ({ n, name, use, left }) =>
    `${plural(n, `${name} marked as ${use}.`, `# shapes marked as ${use}.`)} ${plural(left, "# not marked.", "# not marked.")}`,

  "map.show": "Show",
  "map.view.use": "Use",
  "map.view.changes": "Changes",
  "map.change.added": ({ name }) => `${name}, new`,
  "map.change.removed": ({ name }) => `${name}, removed`,
  "map.change.corrected": ({ name }) => `${name}, corrected`,
  "map.change.match": ({ name }) => `${name}?`,
  "legend.changes": "Changes",
  "legend.unchanged": "Unchanged",
  "legend.added": "Added",
  "legend.corrected": "Corrected",
  "legend.removed": "Removed",
  "legend.match": "Match to answer",
  "review.toResolve": ({ count }) => `${String(count)} to resolve`,
  "review.more": "More",
  "summary.label": "Import summary",
  "details.name": "Name",
  "details.mixed": "Mixed",
  "details.markOff.pointNotPlot": "A point cannot be a plot.",
  "details.markOff.joinedPointsPlotOnly": "Joined points can only be a plot.",
  "site.tab": "Site",
  "site.section.site": "Site",
  "site.section.plots": "Plots",
  "site.section.obstacles": "Obstacles",
  "site.area": "Site area",
  "site.area.note": ({ area }) =>
    `Shared land counted once; the plots add up to ${area}`,
  "site.outerEdge": "Outer edge",
  "site.plots": "Plots",
  "site.obstacles": "Obstacles",
  "site.preview.title": "Buildable-area preview",
  "site.preview.switch": "Show the buildable-area preview on the map",
  "site.preview.body": "with the default setbacks. A preview, not a design.",
  "site.plot.perimeter": ({ length }) => `Perimeter ${length}`,
  "site.plot.holes": count("# hole", "# holes"),
  "site.plot.overlaps": ({ name, area }) => `Overlaps ${name} · ${area}`,
  "site.obstacle.height": ({ height }) => `Height ${height}`,
  "site.voltage.title": ({ name }) => `${name}: voltage not known.`,
  "site.voltage.body": ({ current }) =>
    `It takes the largest ${current} setback in the table until you give the voltage.`,
  "site.show": "Show",
  "site.show.label": ({ name }) => `Show ${name}`,
  "site.editFacts": "Edit names and facts",
  "site.selected.plot": "Selected plot",
  "site.selected.obstacle": "Selected obstacle",
  "site.selected.from": ({ kind, folder }) => `${kind} · from ${folder}`,
  "site.selected.clear": "Clear selection",
  "site.record.area": "Area",
  "site.record.perimeter": "Perimeter",
  "site.record.holes": "Holes",
  "site.record.none": "None",
  "site.record.overlaps": "Overlaps",
  "site.record.type": "Type",
  "site.record.length": "Length",
  "site.record.height": "Height",
  "site.record.width": "Width",
  "site.record.voltage": "Voltage",
  "site.record.notKnown": "Not known",
  "site.record.current": "Current",
  "site.record.setback": "Setback",
  "site.record.setbackDefault": ({ what }) => `Default for ${what}`,
  "revisions.tab": "Revisions",
  "revisions.label": "Site revisions",
  "revisions.title": ({ number }) => `Revision ${String(number)}`,
  "revisions.current": "Current",
  "revisions.downloadTip": "Download the original file",
  "revisions.download": ({ file, number }) =>
    `Download ${file}, the original file of revision ${String(number)}`,
  "revisions.accuracy": ({ accuracy }) => `Accuracy ${accuracy}`,
  "revisions.surveyed": ({ date }) => `Surveyed ${date}`,
  "revisions.accuracySurveyed": ({ accuracy, date }) =>
    `Accuracy ${accuracy} · surveyed ${date}`,
  "revisions.edited": ({ number }) => `Edited from revision ${String(number)}`,
  "revisions.noFile": "No file",
  "revisions.note":
    "A revision never changes. Importing a file, or editing names and facts, makes the next one.",
};

/** The defaults, with whatever the app passed in their place. */
export const siteWords = (labels?: SiteLabels): SiteWords =>
  labels ? { ...SITE_WORDS, ...labels } : SITE_WORDS;
