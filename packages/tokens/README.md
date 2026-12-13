# @rensaar/tokens

Design tokens for Rensaar apps, generated from the Rensaar Design System: CSS
variables, typed constants, self-hosted fonts and brand assets.

Most apps get these through [`@rensaar/ui`](https://github.com/rensaar/rensaar-ui/tree/main/packages/ui), whose theme imports them.
Use this package directly for values CSS can't reach, such as charts, canvas
and email.

## Installation

The package is private, on GitHub Packages. Set up registry access once per
machine as in
[`docs/PACKAGE-ACCESS.md`](https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md),
then point the `@rensaar` scope at it in the app's `.npmrc`:

```
@rensaar:registry=https://npm.pkg.github.com
```

```sh
pnpm add @rensaar/tokens
```

## Usage

Typed constants, per theme:

```ts
import { color, space, textStyle } from "@rensaar/tokens";

const accent = color.light["color-accent"]; // "#496b8c"
```

CSS variables, without the component library:

```css
@import "@rensaar/tokens/tokens.css";

.chart-label {
  color: var(--rs-color-text-muted);
}
```

## Entry points

| Import                          | What it is                                              |
| ------------------------------- | ------------------------------------------------------- |
| `@rensaar/tokens`               | Typed constants: `color`, `space`, `textStyle` and more |
| `@rensaar/tokens/tokens.css`    | CSS variables (`--rs-*`) for both themes, and the fonts |
| `@rensaar/tokens/tokens.json`   | The design system's token file, for tools               |
| `@rensaar/tokens/fonts/*`       | Self-hosted WOFF2 fonts                                 |
| `@rensaar/tokens/brand-mark/*`  | The sun mark                                            |
| `@rensaar/tokens/photography/*` | Brand photography                                       |

## Source

Every value comes from the Rensaar Design System and reaches this package only
through `pnpm sync:design-system`; nothing is edited by hand. The design
system version is in `designSystem`.

## Documentation

- [Repository README](https://github.com/rensaar/rensaar-ui#readme)
- [Changelog](./CHANGELOG.md)

## Versioning

The major version follows the Rensaar Design System: `1.x.y` is design system
V1.

## License

UNLICENSED. Proprietary to Rensaar Private Limited; not for use outside
Rensaar.
