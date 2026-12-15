> **Superseded, kept as history:** the version 1 list of components the design system lacked. DescriptionList and PageFirst are ordinary components in version 2.

# Extensions

Components the library has that the Rensaar Design System doesn't define yet
(ARCHITECTURE §8.4). Each is built only from existing tokens and the brand
book's rules, is tagged `extension` in Storybook, and waits for brand
approval and a place in the design system artifact. Once the design system
adds it, sync the design system, match the component to it, and remove it
from this list.

| Component       | Since    | Issue                                                            | Status                                          |
| --------------- | -------- | ---------------------------------------------------------------- | ----------------------------------------------- |
| DescriptionList | ui 1.6.0 | [rensaar-ui#30](https://github.com/rensaar/rensaar-ui/issues/30) | Waiting for brand approval (design system 1.13) |
| PageFirst       | ui 1.7.0 | [rensaar-ui#33](https://github.com/rensaar/rensaar-ui/issues/33) | Waiting for brand approval (design system 1.13) |

## DescriptionList

Apps need to show a short set of named values: a build's version and
commit, a project's capacity and site. Before this, the SolarLayout build page
used a two-row `Table` with row headers, which is a table with no columns.

How it is drawn, from existing tokens only:

- **Element.** `<dl>` with `<dt>` and `<dd>`, or a `<div>` grouping each pair, as
  HTML allows.
- **Term.** `field-label` (Barlow 12px) in `color-text-muted`, the style the
  design system gives labels. 5.9:1 on the ground in light, 11.2:1 in dark.
- **Value.** `body` (Barlow 15px) in `color-text`. Figures in `data`
  (Barlow Semi Condensed) with tabular numerals, as table figures are
  (`.num.dense`). Code in `code` (JetBrains Mono).
- **Layout.** No frame, fill or rule: the brand prefers whitespace to rules.
  `space-3` between pairs and `space-1` between two values of one term. The
  list follows its container (ARCHITECTURE §7). Below the `tablet`
  container width each term sits above its value. From `tablet` the list is
  a grid of three columns with the term in the first, and from `desktop` a
  grid of four, terms and values aligned on their baselines with a
  `space-4` gap between columns.
- **Overflow.** Values wrap and break unbroken strings (`overflow-wrap:
anywhere`), so a commit hash never pushes the page sideways.

No new colour pair, so no new contrast check.

## PageFirst (pagination for lists paged by cursor)

Some APIs page by cursor: each answer holds a page of items and the cursor of
the next page (SolarLayout's project list, ADR 031 in solarlayout-groundmount).
They can't say how many pages there are or which page is on screen, so the
design system's Pagination, which links numbered pages, has nothing to number.
A cursor list can only go to the next page, while there is one, or back to the
first page.

How it is drawn, from the existing Pagination only:

- **Pattern.** The same `<nav class="pagination">` holding two steps:
  `PageFirst`, then `PageNext`. No page numbers, no gap and no previous step.
- **First page.** The `.page` square previous and next already use
  (`target-min`, 44px on touch, hover in `accent-100` and `accent-700`), with
  Lucide `chevrons-left` at stroke 1.5, the icon Lucide gives for "to the
  start". Labelled "First page". On the first page it is `aria-disabled` and
  drops to 45%, as previous does.
- **Next page.** `PageNext`, unchanged. Disabled when there is no next cursor.

It was chosen over a "Show more" button because it keeps one pattern for
paged lists: the same squares, chevrons and places as numbered pagination,
and a URL for each page.

No new colour pair, so no new contrast check.
