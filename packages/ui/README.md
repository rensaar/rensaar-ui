# @rensaar/ui

React components and the Tailwind CSS theme for Rensaar web apps, built on
the Rensaar Web Design System.

- Accessible components in light and dark themes, mobile-first.
- A Tailwind CSS v4 theme generated from the design system's tokens.
- Server-component friendly: components that need the browser carry
  `"use client"`.

## Requirements

- React 19 and React DOM 19
- Tailwind CSS 4.1 or later
- Safari 16.4+, Chrome 111+, Firefox 128+

## Installation

The package is private, on GitHub Packages. Set up registry access once per
machine as in
[`docs/PACKAGE-ACCESS.md`](https://github.com/rensaar/rensaar-ui/blob/main/docs/PACKAGE-ACCESS.md),
then point the `@rensaar` scope at it in the app's `.npmrc`:

```
@rensaar:registry=https://npm.pkg.github.com
```

```sh
pnpm add @rensaar/ui @rensaar/tokens lucide-react
pnpm add -D @rensaar/eslint-config
```

## Usage

In the app's global stylesheet:

```css
@import "tailwindcss";
@import "@rensaar/ui/theme.css";
@source "../node_modules/@rensaar/ui/dist"; /* Tailwind v4 does not scan node_modules */
```

Then import components from the package root, or from a component's own
subpath to load less:

```tsx
import { Button, Spinner } from "@rensaar/ui";
import { Dialog, DialogContent } from "@rensaar/ui/dialog";

export function Saving() {
  return (
    <Button disabled>
      <Spinner label="Saving" /> Saving…
    </Button>
  );
}
```

For light and dark themes, wrap the app in `ThemeProvider` (and add
`ThemeScript` to the document head when server rendering).

## Entry points

| Import                    | What it is                                                 |
| ------------------------- | ---------------------------------------------------------- |
| `@rensaar/ui`             | Every component                                            |
| `@rensaar/ui/<component>` | One component, e.g. `@rensaar/ui/dialog`                   |
| `@rensaar/ui/marketing`   | The blocks of a marketing page: nav, hero, pricing, footer |
| `@rensaar/ui/clerk`       | `clerkAppearance`, the look of Clerk's sign-in forms       |
| `@rensaar/ui/theme.css`   | The Tailwind theme: tokens as utilities, fonts             |

## Documentation

- [Setup guide](https://github.com/rensaar/rensaar-ui#readme): Tailwind for
  Next.js and Vite, theming, CI access.
- Storybook: every component's variants, states and usage notes.
- [Moving from version 1](https://github.com/rensaar/rensaar-ui/blob/main/docs/MIGRATING-2.0.md)
- [Changelog](./CHANGELOG.md)

## Versioning

The major version follows the Rensaar Web Design System. Minor versions add components or tokens; patch versions fix them.

## License

UNLICENSED. Proprietary to Rensaar Private Limited; not for use outside
Rensaar.
