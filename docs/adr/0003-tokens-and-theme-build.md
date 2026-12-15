# 0003. How the tokens and Tailwind theme are built and shipped

- Status: superseded by 0011
- Date: 2026-12-13

> Replaced by [ADR 0011](0011-token-source-and-generation.md).

## Context

Phase 2 builds `@rensaar/tokens` and the Tailwind theme from the imported
design system. Three details differ from, or are not settled by,
ARCHITECTURE.md.

## Decisions

1. **The fonts ship from `@rensaar/tokens`, not `@rensaar/ui/fonts`.**
   `tokens.css` declares the `@font-face` rules, so the WOFF2 files sit
   beside it in the same package (`@rensaar/tokens/fonts/*`) and the URLs are
   plain relative paths. A copy in `@rensaar/ui` would be a second copy of
   the same files, and would need a build step to keep it equal. Consumers
   lose nothing: `@rensaar/ui/theme.css` imports `@rensaar/tokens/tokens.css`,
   which brings the fonts, and `@rensaar/tokens` is a dependency of
   `@rensaar/ui`.

2. **Generated files are committed and compared in CI.**
   `packages/tokens/src/generated/tokens.css`, `tokens.ts` and
   `packages/ui/theme.css` are written by `pnpm generate` and checked in.
   CI runs `pnpm check:generated` (regenerate in memory, fail on any
   difference), and a test does the same. Reviewers see the effect of a
   design system import as a diff. Prettier ignores these files so the
   check is byte for byte.

3. **Touch targets, gutters and page margins are `--spacing-*` theme
   variables.** Tailwind v4 has no `--size-*` namespace; `w-`, `h-`,
   `min-h-` and `size-` read `--spacing-*`. So `target-touch` becomes
   `--spacing-touch` (`min-h-touch`), and the gutters and margins become
   `--spacing-gutter-<viewport>` and `--spacing-margin-<viewport>`.
   `container-max` becomes `--container-page` (`max-w-page`), and the two
   breakpoints are also container sizes (`@tablet:`, `@desktop:`).

The lint guards are a local ESLint rule (`eslint-rules/rensaar.js`) rather
than a third-party plugin: no maintained plugin covers the token scale and
the literal checks together, and the rule is about 130 lines with a test.

The repo's TypeScript scripts and generator run on Node 26 directly (type
stripping), so they use `.ts` import paths and erasable syntax only
(`allowImportingTsExtensions`, `erasableSyntaxOnly`).

## Consequences

- ARCHITECTURE §§4, 6 and 10 are updated to match.
- When the font URL is resolved by an app's bundler (Next.js, Vite), the
  relative path from `tokens.css` must survive Tailwind's import inlining.
  The reference app checks this in Phase 6.
