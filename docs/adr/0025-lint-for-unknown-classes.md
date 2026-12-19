# 0025. A lint rule reports classes the theme doesn't have

- Status: accepted
- Date: 2026-12-19
- Amends: [0013](0013-no-design-literals.md)

## Context

Tailwind writes no CSS for a misspelt or removed class, and says nothing. A test
finds these in our components, but nothing did in the stories or in the apps.
When this rule first ran here, it found five: four in stories, and the ring of
`DonutChart`, whose grey track had never been drawn. Our test had missed that
one because it misread the quotes on lines with several attributes.

## Decision

- `@rensaar/eslint-config` has a third preset for code, `classes()`. It is
  `no-unknown-classes` of `eslint-plugin-better-tailwindcss`, which asks
  Tailwind itself, with the app's own theme. Writing our own would repeat it.
- An app names the CSS file that loads its theme. The preset stops if the file
  isn't there: the plugin would check against Tailwind's defaults instead.
- This repository uses it for components and stories.

## Consequences

- The package has its first dependency, and `tailwindcss` as a peer.
- It reads `className`, `cn()` and `cva()`, not a class in a constant of another
  name. For components, `packages/ui/test/classes.test.ts` still covers those.
- Nothing changes for an app until it adds the preset.
