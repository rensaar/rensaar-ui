# @rensaar/tokens

The values of the Rensaar Web Design System: CSS variables, typed constants,
self-hosted fonts and the sun mark.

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

const line = color.light["color-chart-1"];
```

CSS variables, without the component library:

```css
@import "@rensaar/tokens/tokens.css";

.chart-label {
  color: var(--rw-color-text-muted);
}
```

## Entry points

| Import                         | What it is                                              |
| ------------------------------ | ------------------------------------------------------- |
| `@rensaar/tokens`              | Typed constants: `color`, `space`, `textStyle` and more |
| `@rensaar/tokens/tokens.css`   | CSS variables (`--rw-*`) for both themes, and the fonts |
| `@rensaar/tokens/tokens.json`  | The values in the W3C Design Tokens format              |
| `@rensaar/tokens/fonts/*`      | Self-hosted WOFF2 fonts                                 |
| `@rensaar/tokens/brand-mark/*` | The sun mark                                            |

## Documentation

- [Where the values come from](https://github.com/rensaar/rensaar-ui/blob/main/docs/TOKENS.md)
- [Brand book](https://github.com/rensaar/rensaar-ui/blob/main/design/web-ds/README.md)
- [Changelog](./CHANGELOG.md)

## Versioning

The major version follows the Rensaar Web Design System.

## License

UNLICENSED. Proprietary to Rensaar Private Limited; not for use outside
Rensaar.
