# 0002. TypeScript 6.0 rather than 7.0

- Status: accepted
- Date: 2026-12-13

## Context

The build prompt asks for the latest stable TypeScript. On 2026-12-13 that
is 7.0.2, the native (Go) port. The latest typescript-eslint, 8.75.0,
declares `typescript >=4.8.4 <6.1.0` as its peer range, so typed linting,
which the repo relies on (`strictTypeChecked`, and the type-aware guards
planned for Phase 2), does not support TypeScript 7.

Running two compilers (7 for `tsc`, 6 for ESLint) would let the type checker
and the linter disagree about the same code.

## Decision

Pin TypeScript **6.0.3** (the latest 6.x) everywhere: root, packages and
apps. Use only options that remain valid in 7.0 (no `baseUrl`, `moduleResolution: bundler`).

## Consequences

- Move to TypeScript 7 when typescript-eslint supports it; check its peer
  range with `npm view typescript-eslint peerDependencies` when updating
  dependencies.
- Also check Storybook, Vite and the package build tool for TypeScript 7
  support at that time.
