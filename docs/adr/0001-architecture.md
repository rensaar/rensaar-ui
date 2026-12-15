# 0001. Architecture of Rensaar UI

- Status: amended by 0010
- Date: 2026-12-13

> [ADR 0010](0010-build-from-the-web-design-system.md) moves the authority for the design into this repo.

## Context

Every Rensaar web app needs the same components, built to the Rensaar Design
System, installable as a versioned dependency.

## Decision

Adopt the architecture in [`../ARCHITECTURE.md`](../ARCHITECTURE.md): a
Turborepo + pnpm monorepo with `@rensaar/tokens` and `@rensaar/ui`, Tailwind
CSS v4 with a CSS-first theme generated from the design system's tokens,
Radix UI for behaviour, Storybook (11 since ADR 0004) for the workshop, tests and docs,
Changesets for versioning, and private publishing to GitHub Packages under
the `@rensaar` scope. A separate Next.js reference app consumes the published
package.

The Rensaar Design System remains the authority; this library implements it.

## Consequences

Later ADRs record where a tool's current behaviour required a departure from
ARCHITECTURE.md, or where a decision there was refined.
