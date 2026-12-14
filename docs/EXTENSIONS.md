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
