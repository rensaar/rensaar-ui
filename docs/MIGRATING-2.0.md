# Moving an app from version 1 to version 2

Version 2 looks different everywhere: rounded corners, Inter, a blue accent and
layered shadows. Most components keep their names and props. This page lists
what doesn't.

## Steps

1. Upgrade, and add the lint rule:

   ```sh
   pnpm add @rensaar/ui@^2 @rensaar/tokens@^2
   pnpm add -D @rensaar/eslint-config
   ```

2. Add the preset to `eslint.config.js`: `import { app } from "@rensaar/eslint-config"`, then `app()` in the list.
3. Run the type checker. It finds every changed prop and removed component.
4. Run ESLint. It finds handwritten values.
5. Search for the old class names in the table below. Nothing reports these: a
   class that no longer exists simply does nothing.
6. Look at every screen in both themes, at phone and desktop width.

## Components

| Version 1                                                                   | Version 2                                                                                                                        |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `Tag`                                                                       | `Badge`. Tones: `accent` → `brand`, `error` → `danger`, `outline` stays                                                          |
| `Blueprint`, `BlueprintCorners`, `Figure`, `Duotone`                        | Removed. Use `Card`, or a plain `<figure>`                                                                                       |
| `CardKicker`                                                                | Removed. Use `CardDescription`, or a `Badge`                                                                                     |
| `CardMeta`                                                                  | Removed. Use `CardDescription` in the header or `CardFooter`                                                                     |
| `Card elevation`                                                            | `variant="raised"` (default) or `"flat"`; `interactive` for a card that is a link                                                |
| `CardTitle` directly in `Card`                                              | Inside `CardHeader`; the content goes in `CardBody`                                                                              |
| `Button size="icon"`                                                        | `iconOnly`, with any size                                                                                                        |
| `Toast action`                                                              | Also needs `actionAltText`, which says how to do the same without the toast                                                      |
| `tagVariants`, `TagTone`; `@rensaar/ui/tag`, `/blueprint`, `/duotone`       | Removed. Use `Badge` and `@rensaar/ui/badge`                                                                                     |
| `Alert tone="error"`, `Toast tone="error"`                                  | `tone="danger"`                                                                                                                  |
| `Text variant="body"`, `"caption"`, `"kicker"`, `"data"`                    | `"md"`, `"xs"`, `"eyebrow"`, `"figure"`                                                                                          |
| `Text tone="accent"`                                                        | `tone="brand"`                                                                                                                   |
| `Heading size={5}`, `size={6}`                                              | `size={4}`, the smallest                                                                                                         |
| `Icon size="meta"`, `"button"`, `"iconButton"`, `"standalone"`, `"inherit"` | `sm`, `md` (16px, now the default), `lg`, `xl`. Inside a `Button`, leave it out                                                  |
| `Progress` without a `value`                                                | Not possible. Use `Spinner` when there is no measure                                                                             |
| `Spinner variant`                                                           | Removed. `size="md"` or `"lg"`; the colour follows the text                                                                      |
| `DialogContent` with a title and actions                                    | Put the title and description in `DialogHeader`, the content in `DialogBody`                                                     |
| `DropZone title`                                                            | Removed. The prompt is made from `buttonLabel` and `dropLabel`                                                                   |
| `MultiCombobox`                                                             | `MultiSelect`, with the same options and values                                                                                  |
| `RecordCard figure`                                                         | Removed. Put the figure in `meta`                                                                                                |
| `RecordCard meta`                                                           | A list of items: `meta={["50.04 MWp", "12 Dec 2026"]}`                                                                           |
| `TableWrap sticky`                                                          | Removed: the header always sticks                                                                                                |
| `AppShell` sidebar `collapsed`, `expanded`                                  | Removed: pinned from desktop, a sheet below it                                                                                   |
| `Nav`, `NavBrand`, `NavLinks`, `NavLink`                                    | Removed. `SiteNav variant="minimal"`, `SiteLogo` and `SiteNavLink` from `@rensaar/ui/marketing`; a signed-in app uses `AppShell` |
| `PageLink`, `PageGap`, `pageRange`                                          | Removed: no numbered pages. Use `PageSummary` with `PagePrevious` and `PageNext`                                                 |
| `PagePrevious`, `PageNext`, `PageFirst` `aria-label`                        | They are text buttons now; the text is `label`                                                                                   |

Behaviour that changed without a new name, so TypeScript won't point it out:

- **`Combobox`:** emptying the field and leaving it now clears the choice and
  calls `onValueChange(null)`. Version 1 kept the old choice.
- **`NumberInput`:** with a `name`, the form now receives the plain number
  (`482500`), not the grouped text (`4,82,500`). Text that is not a number
  stops the form; in a form with `noValidate` it is sent as typed (from 2.0.1;
  2.0.0 sent an empty value or the last number), so check it on the server.
- **`Select`:** `className` applies to the wrapper, so use it for width and
  position.
- **`BulkBar`:** the count is in its own element, so a test that looks for the
  text "3 selected" in one piece no longer finds it.
- **Scrollbars:** every scrolling region gets a thin scrollbar in the theme's
  colours. Use `scrollbar-none` to hide one.

Version 2 also has many new components. The release notes list them, and
Storybook shows them.

## Sign-in with Clerk

An app that styles Clerk itself can drop that. Wrap the page in `AuthShell`,
pass `clerkAppearance` from `@rensaar/ui/clerk` to `ClerkProvider`, and put this
line before Tailwind's import:

```css
@layer theme, base, clerk, components, utilities;
```

`clerkAppearance` also styles the window that Clerk's `openUserProfile()` opens
(from 2.0.1).

## Class names

| Version 1                                         | Version 2                                                 |
| ------------------------------------------------- | --------------------------------------------------------- |
| `bg-bg`                                           | `bg-default`                                              |
| `text-ink`                                        | `text-default`, or `text-strong` for headings and figures |
| `border-divider`                                  | `border-default`                                          |
| `bg-accent`, `text-accent`, `border-accent`       | `bg-brand`, `text-brand-text`, `border-brand-border`      |
| `bg-accent-100`, `bg-neutral-100` and other steps | A purpose: `bg-brand-subtle`, `bg-muted`                  |
| `text-error`, `border-error`                      | `text-danger`, `border-danger-border`                     |
| `font-heading`, `font-body`, `font-dense`         | Remove: Inter is the default. `font-mono` stays           |
| `text-body`, `text-caption`, `text-data`          | `text-md`, `text-xs`, `text-figure`                       |
| `rounded-code`                                    | `rounded-xs`                                              |
| `size-mark`, `bg-blueprint-mark` and similar      | Remove                                                    |

**Spacing numbers now mean 4px, not 3.4px.** `p-4` was 13.6px and is 16px, so
layouts become slightly roomier without a change.

## `@rensaar/tokens`

| Version 1                                         | Version 2                                                                             |
| ------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--rs-*` CSS variables                            | `--rw-*`                                                                              |
| `color.light["color-accent"]`                     | `color.light["color-brand"]`                                                          |
| `color.light["color-accent-600"]` and other steps | A purpose, such as `color-chart-1`                                                    |
| `motion`                                          | `duration`, `easing`                                                                  |
| `fontWeight`                                      | `typography`                                                                          |
| `iconSize`                                        | `size`                                                                                |
| `blueprint`, `@rensaar/tokens/photography/*`      | Removed                                                                               |
| `designSystem.pluginVersion`                      | Removed. `designSystem.version` says which design system version the values come from |
