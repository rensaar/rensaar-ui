# 0005. Where component stories live, and how the library builds

- Status: amended by [0018](0018-marketing-subpath.md) (the marketing blocks)
- Date: 2026-12-13

## Context

ARCHITECTURE §4.2 put each component's story and MDX file beside its code in
`packages/ui/src/components/<Name>/`, and §10 said to build with tsup or Vite
library mode, unbundled per file.

Two things in the current tools change that.

- **Stories.** Storybook 11's CSF factories (ADR 0004) make every story file
  import the app's preview (`preview.meta()`), and play functions import
  `storybook/test`. A story inside `packages/ui` would therefore reach into
  `apps/storybook/.storybook/` and need Storybook as a dependency of the
  published package. Package `imports` (`#.storybook/preview`) cannot point
  outside the package either.
- **Build.** TypeScript 6 (ADR 0002) emits one ES module per source file,
  keeps `"use client"` at the top of the files that have it, and with
  `rewriteRelativeImportExtensions` turns the source's `./x.ts` imports into
  `./x.js`. That is exactly the unbundled per-file output §10 asks for,
  without a bundler.

## Decision

- Component code, its `index.ts` and its unit tests (`<Name>.test.tsx`,
  jsdom + Testing Library) stay in `packages/ui/src/components/<Name>/`.
- Its stories and docs page (`<Name>.stories.tsx`, `<Name>.mdx`) live in
  `apps/storybook/src/components/<Name>/`. Storybook resolves `@rensaar/ui`
  to the library's source (`.storybook/main.ts`), so docgen reads the
  TypeScript props and edits reload at once.
- The library builds with `tsc -p tsconfig.build.json`, per file. A unit test
  checks that exactly the files using state, effects or context start with
  `"use client"`, and that every component has a root and a subpath export.

## Consequences

- The published package carries no Storybook code or types.
- Stories test the source; the built package is checked by publint and
  attw (Phase 5) and by the reference app (Phase 6).
- ARCHITECTURE §§4.2 and 10 are updated to match.
