# Contributing to Rensaar UI

## Before you start

1. Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
2. Read the Rensaar Design System: its brand book, its tokens and the
   component CSS it ships. In Claude Code, invoke
   `/rensaar-design-system:rensaar-design-system`. The design system wins
   over this repo whenever they disagree.

## Set up

- Node: the version in [`.nvmrc`](.nvmrc) (`nvm use`).
- pnpm: the version in `packageManager` (`corepack enable`).
- `pnpm install` also installs the pre-commit hook (lint-staged runs ESLint
  and Prettier on staged files).

## Workflow

- Branch from `main`; one branch per change.
- Small, [conventional](https://www.conventionalcommits.org/) commits
  (`feat(ui): add Tag`, `fix(tokens): …`, `docs: …`).
- Open a pull request into `main`. CI (lint, typecheck, test, build) must
  pass and one review is required.
- Every change to a published package carries a changeset
  (`pnpm changeset`; [`.changeset/README.md`](.changeset/README.md) says
  which bump).

## Adding a component

Put it in `packages/ui/src/components/<Name>/`:

- `<Name>.tsx`, `index.ts`
- `<Name>.stories.tsx`: every variant × light/dark × 360 / 768 / 1280px,
  plus disabled, focus, error, long-content and empty states, with `play`
  interaction tests.
- `<Name>.test.tsx`: unit tests for any logic.
- `<Name>.mdx` when the docs need more than autodocs.

### Definition of done

A component is done when:

1. It matches the design system (brand book, tokens, `bundle.css`
   reference) in both themes.
2. It uses only theme utilities: no arbitrary values, no literals.
3. It has stories for every variant, state, theme and viewport.
4. Interaction and unit tests pass; axe passes; contrast passes.
5. It has docs: autodocs plus usage and dos and don'ts.
6. It is exported from the package entry and its own subpath.
7. It has a changeset.

## Something the design system doesn't have

Follow ARCHITECTURE §8.4: build it only from existing tokens and brand rules,
mark it `Extension` in Storybook, list it in `docs/EXTENSIONS.md`, and get
brand approval so it can be added to the design system itself.

## Updating the design system import

Only through `pnpm sync:design-system` on a branch, with a changeset (minor
for added or changed tokens, patch for fixes). Never edit
`packages/tokens/src/source/` by hand: CI checks its hashes.

## Decisions

Record decisions that change or refine the architecture as short ADRs in
[`docs/adr/`](docs/adr/).
