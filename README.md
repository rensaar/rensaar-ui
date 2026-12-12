# Rensaar UI

The shared React component library for every Rensaar web app. It implements
the **Rensaar Design System**, Rensaar's approved brand design system; it
does not define the brand.

| Package           | What it is                                                                     |
| ----------------- | ------------------------------------------------------------------------------ |
| `@rensaar/tokens` | Design tokens generated from the design system: CSS variables, typed constants |
| `@rensaar/ui`     | React 19 components, the Tailwind CSS v4 theme and the fonts                   |

> **Status:** scaffold. Tokens, the Tailwind theme, Storybook and the
> components are being built in phases; see
> [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Install

_To be written in Phase 5, when the first version is published to GitHub
Packages._ The reference app
[`rensaar-ui-ref-impl-app`](https://github.com/rensaar/rensaar-ui-ref-impl-app)
follows this section word for word.

## Set up Tailwind

_To be written with the theme in Phase 2 (ARCHITECTURE §6.5)._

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
```

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before adding a component.
