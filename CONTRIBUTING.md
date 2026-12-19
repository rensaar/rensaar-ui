# Contributing to Rensaar UI

## Before you start

1. Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
2. Read the [brand book](design/web-ds/README.md), and open the component's card in
   `design/web-ds/components/<Name>/`. That folder is a pinned copy of the
   design system: never edit it.

## Set up

- Node: the version in [`.nvmrc`](.nvmrc) (`nvm use`).
- pnpm: the version in `packageManager` (`corepack enable`).
- `pnpm install` also installs the pre-commit hook (lint-staged runs ESLint
  and Prettier on staged files).

## Workflow

- Branch from `main`; one branch per change.
- Small, [conventional](https://www.conventionalcommits.org/) commits
  (`feat(ui): add Slider`, `fix(tokens): …`, `docs: …`).
- Open a pull request into `main`. CI (lint, typecheck, test, build) must
  pass and one review is required.
- Every change to a published package carries a changeset
  (`pnpm changeset`; [`.changeset/README.md`](.changeset/README.md) says
  which bump).

## Adding a component

First ask whether an unrelated product could use it unchanged. If not, it lives
in the app that owns it, not here
([ADR 0024](docs/adr/0024-app-components-live-in-the-app.md)).

In `packages/ui/src/components/<Name>/`:

- `<Name>.tsx`, `index.ts`
- `<Name>.test.tsx`: unit tests for its logic.

In `apps/storybook/src/components/<Name>/`:

- `<Name>.stories.tsx`: a `Card` story with the same content as the design
  card, then one for every variant and state, with `play` checks where
  something can go wrong in a browser.
- `<Name>.mdx`: when to use it, dos and don'ts.

**Read [`docs/TESTING.md`](docs/TESTING.md) before you write either of them.** It
says what to test, where, and what not to test.

Compare the `Card` story with the design card in light and dark, at 360, 768
and 1280px, and put the images in the pull request.

### Definition of done

A component is done when:

1. It matches its design card in light and dark, at 360, 768 and 1280px.
2. It uses only theme utilities, with no lint exceptions.
3. It has stories for every variant and state, and a `Card` story.
4. Its tests follow [`docs/TESTING.md`](docs/TESTING.md) and pass; axe passes;
   contrast passes.
5. It has docs: autodocs plus usage and dos and don'ts.
6. It is exported from the package entry and its own subpath.
7. It has a changeset.
8. Its pull request shows screenshots: new, or before and after.

## Something the design system doesn't have

A value, a look, a variant or a component: stop and ask the design system's
owner. Don't add it here (ARCHITECTURE §8.4).

## A new version of the design system

Import it, run `pnpm tokens` and commit both, as
[`docs/TOKENS.md`](docs/TOKENS.md) says.

## Decisions

Record decisions that change or refine the architecture as short ADRs in
[`docs/adr/`](docs/adr/).
