# Extensions

Components the library has that the Rensaar Design System doesn't define yet
(ARCHITECTURE §8.4). Each is built only from existing tokens and the brand
book's rules, is tagged `extension` in Storybook, and waits for brand
approval and a place in the design system artifact. Once the design system
adds it, sync the design system, match the component to it, and remove it
from this list.

| Component        | Since    | Issue                                                            | Status                                          |
| ---------------- | -------- | ---------------------------------------------------------------- | ----------------------------------------------- |
| DescriptionList  | ui 1.6.0 | [rensaar-ui#30](https://github.com/rensaar/rensaar-ui/issues/30) | Waiting for brand approval (design system 1.13) |
| PageFirst        | ui 1.7.0 | [rensaar-ui#33](https://github.com/rensaar/rensaar-ui/issues/33) | Waiting for brand approval (design system 1.13) |
| AppShell account | ui 1.8.0 | [rensaar-ui#36](https://github.com/rensaar/rensaar-ui/issues/36) | Waiting for brand approval (design system 1.13) |
| Avatar           | ui 1.9.0 | [rensaar-ui#39](https://github.com/rensaar/rensaar-ui/issues/39) | Waiting for brand approval (design system 1.13) |
| AccountMenu      | ui 1.9.0 | [rensaar-ui#39](https://github.com/rensaar/rensaar-ui/issues/39) | Waiting for brand approval (design system 1.13) |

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

## AppShell account (the account control in the header)

Apps need the signed-in person's account menu in the same place on every
screen, and it grows: managing the account, a staff admin console, signing
out. SolarLayout opens its staff admin console from it. The design system's
App shell has a header (`.shell-header`) with the page's title and actions,
and a sidebar foot, but no account position. Repeating the control in every
page's header would let pages drift apart.

How it is drawn, from existing tokens and rules only:

- **Place.** `AppShell`'s `account` prop. Each `AppShellHeader` renders it
  last in the bar: right of the page's own action, in the bar's existing
  `space-3` gap, vertically centred. Below 600px it sits opposite the
  menu button.
- **Look.** No frame, fill or rule of its own. The control is the app's: an
  icon `Button` (`size="icon"`, ghost), so it takes the button's focus ring
  and grows to `target-touch` on a coarse pointer. Its menu is a `Menu`,
  aligned to its end. From ui 1.9.0 the control is `AccountMenu`, with a
  round `Avatar` (below).
- **Docs.** The App shell's "Do" moves account from the sidebar footer to
  this slot; settings stay in the footer.

## Avatar

The account control needs the person, not a generic icon: their picture
when the sign-in provider has one, their initials when it does not.

How it is drawn, from existing tokens only:

- **Shape.** A circle the size of an icon button: `target-min` (36px),
  `target-touch` (44px) on a coarse pointer. This is the exception the brand
  is asked to approve: the brand book keeps round for the sun mark (and the
  spinner's ring and radio dots). People find "me" by a round avatar, and a
  square photo of a face reads as a document thumbnail.
- **Picture.** Cropped to the circle (`object-fit: cover`), inside a
  `divider` hairline that keeps a pale photo's edge on the ground. Photos of
  people are shown as they are, not through the duotone: the duotone is for
  the brand's own photography.
- **Loading.** While the picture loads, the circle is the `Skeleton`
  (`neutral-200`, its slow breathing, still under reduced motion), never the
  initials, so nothing flashes from initials to a photo.
- **Initials.** With no picture or one that fails: the first letters of the
  first and last words (1 for 1 word), whole graphemes, in `heading-6`
  (Barlow Condensed 600) in `accent-800` on `accent-100`, the accent tag's
  pair (9.1:1 light, 11.5:1 dark), inside the same `divider` hairline,
  which keeps the pale tint's edge on the ground. With no name, Lucide
  `user-round` at stroke 1.5 on the same tint.
- **Accessibility.** Decorative (`aria-hidden`): the control around it names
  the person.

No new colour pair, so no new contrast check.

## AccountMenu

The account control itself, so every app draws the same one in the App
shell's `account` slot.

- **Trigger.** A ghost icon `Button` holding the `Avatar`, so it takes the
  button's focus ring and touch size. The button stays square; only the
  avatar inside is round. The app gives it a label that names the person.
- **Menu.** The existing `Menu`, aligned to the button's end. It opens with
  the person's name in `input-text` (Barlow 14px) and `color-text`, and
  under it their email in `hint` (12px) and `color-text-muted`, wrapping
  long addresses; this header is a menu label, skipped by the arrow keys.
  A `MenuSeparator`, then the app's `MenuItem`s.
- **Loading.** While the app does not know the person, a round skeleton
  the button's size stands in its place with `role="status"` and the app's
  label, so the header does not move when the person arrives.

No new colour pair, so no new contrast check.
