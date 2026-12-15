# 0018. Marketing blocks in their own subpath

- Status: accepted
- Date: 2026-12-15

## Context

The design system has cards for a marketing page: `SiteNav`, `Hero`,
`LogoStrip`, `FeatureGrid`, `StatsBand`, `Pricing`, `CtaBand` and
`SiteFooter`. The Rensaar site needs them and the apps mostly don't. ADR 0005 gives
every component its own folder in `src/components/`, its own subpath and a
place in the package root.

## Decision

- The blocks live in `packages/ui/src/marketing/`, one file each, and are
  exported together from `@rensaar/ui/marketing`. They are not in the package
  root.
- Their stories and docs live in `apps/storybook/src/marketing/`, and the
  landing page in `apps/storybook/src/pages/`.
- They take their content as props and children. The logos, product drawing,
  figures and prices on the cards are placeholders, so they are only in the
  stories.
- `SiteNav` is also the top bar of an app's public pages, such as a shared
  link, with `variant="minimal"`. It replaces version 1's `Nav`.
- Everything else in ADR 0005 stands.

## Consequences

- An app's autocomplete doesn't offer a `Hero`, and a marketing page has one
  import for its blocks.
- Tailwind scans the whole package, so an app's stylesheet includes the
  blocks' classes too.
- A part that apps need as well, such as an illustration, goes in
  `src/components/` instead.
