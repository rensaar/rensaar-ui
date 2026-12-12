# 0004. Storybook 11 rather than 10

- Status: accepted
- Date: 2026-12-13

## Context

ARCHITECTURE.md and the build prompt name "Storybook 10 (latest stable)".
When Phase 3 started, the latest stable release was **11.0.5**. The intent
was the latest stable version, and the standing rule is to use current
versions and record any difference from the plan.

What changes in 11 that matters here (from the official migration guide):

- Node 22.12+, Vite 6.3+, Vitest 4+, TypeScript 5.9 or 6.x (TypeScript 7
  is not supported for docgen; the repo already pins 6.0.3, ADR 0002).
- CSF factories (`defineMain`, `definePreview`, `preview.meta()`,
  `meta.story()`) are the recommended story format.
- `@storybook/test-runner` is gone; story tests run through
  `@storybook/addon-vitest` (which ARCHITECTURE already chose).
- `globalTypes` defaults move to `initialGlobals`; viewports are
  `parameters.viewport.options` with `initialGlobals.viewport`.
- `storybook dev` no longer opens a browser by itself.

## Decision

Use Storybook **11.0.5** with `@storybook/react-vite`, `addon-docs`,
`addon-a11y` and `addon-vitest`, written in CSF factories. Vitest 5.1.2
with `@vitest/browser-playwright` runs every story in Chromium, once per
theme.

## Consequences

- ARCHITECTURE §§2, 9, 10, 12 and 15 are updated.
- Component stories in Phase 4 use `preview.meta()` / `meta.story()`.
- CI installs Playwright's Chromium before the tests.
