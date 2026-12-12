# Rensaar UI

The shared React component library for every Rensaar web app. It implements
the **Rensaar Design System**, Rensaar's approved brand design system; it
does not define the brand.

| Package           | What it is                                                                            |
| ----------------- | ------------------------------------------------------------------------------------- |
| `@rensaar/tokens` | Design tokens generated from the design system: CSS variables, typed constants, fonts |
| `@rensaar/ui`     | React 19 components and the Tailwind CSS v4 theme                                     |

> **Status:** tokens, the Tailwind theme and the Storybook foundations are
> in place. The components are being built in phases; see
> [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Install

_To be written in Phase 5, when the first version is published to GitHub
Packages._ The reference app
[`rensaar-ui-ref-impl-app`](https://github.com/rensaar/rensaar-ui-ref-impl-app)
follows this section word for word.

## Set up Tailwind

In the app's global stylesheet:

```css
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind v4 does not scan node_modules */
```

The theme replaces Tailwind's defaults with the design system's tokens only:
`bg-bg`, `text-ink`, `text-muted`, `border-control`, `text-error`,
`font-heading`, `text-heading-1`, `p-1`…`p-8`, `min-h-touch`, `shadow-md`,
`rounded-code`, and the `tablet:` (600px) and `desktop:` (1024px)
breakpoints. Default utilities such as `bg-blue-500`, `rounded-xl` or `md:`
produce nothing. The fonts are self-hosted and load with the theme. The full
mapping is in [ARCHITECTURE §6.2](docs/ARCHITECTURE.md).

For values CSS cannot reach (charts, canvas, email), import the typed
constants: `import { color } from "@rensaar/tokens"`.

## Theming

_Light and dark themes, set with `data-theme` on `<html>` before first paint.
To be written with `ThemeProvider` in Phase 4._

## Browser support

Tailwind CSS v4 targets modern browsers, so this library does too: Safari
16.4+, Chrome 111+, Firefox 128+.

## Develop

```sh
pnpm install
pnpm build
pnpm lint
pnpm test             # includes every story, in both themes, in Chromium
pnpm storybook        # the workshop and docs on http://localhost:6006
pnpm build-storybook  # static site in apps/storybook/storybook-static
```

The first time, install the test browser:
`pnpm --filter @rensaar/storybook exec playwright install chromium`.

The design system reaches this repo only through `pnpm sync:design-system`
(from the installed `rensaar-design-system` plugin), on a branch, with a
changeset. After a sync, run `pnpm generate` and commit what changes.

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before adding a component.
