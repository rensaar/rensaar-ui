# Rensaar UI: standing rules for Claude Code

This repo is the shared React component library for every Rensaar web app
(`@rensaar/tokens`, `@rensaar/ui`) and its Storybook. The full spec is
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md); the build plan is
[`docs/CLAUDE_CODE_PROMPT.md`](docs/CLAUDE_CODE_PROMPT.md).

## The design system is the authority

The **Rensaar Design System** is the brand. This library implements it and
never defines it.

- Before building or restyling anything, invoke
  `/rensaar-design-system:rensaar-design-system`. Say which source it used
  (live artifact or bundled copy) and its version.
- Read the plugin's `references/brand-book.md`, `references/formats.md`
  (section "Web pages, app screens, HTML email") and `assets/tokens.json`.
  Use `assets/bundle.css` as the visual reference for each component: match
  it, don't copy it.
- **Precedence:** brand book > design system tokens > `docs/ARCHITECTURE.md`
  > the build prompt > your own judgement.
- If the plugin isn't installed, stop and say so. Don't build from memory.
- Brand files reach this repo only through `pnpm sync:design-system`, on a
  branch, with a changeset. Never edit `packages/tokens/src/source/` by hand.

## Rules

- **Nothing invented.** Every colour, font, size, space, radius, shadow and
  state comes from the tokens. No new hues, no rounded corners (code blocks
  only), no other logo, no emoji. Missing from the design system? Follow the
  extension process (ARCHITECTURE §8.4) and tell the user.
- **No hard-coding.** No hex, rgb, px or arbitrary Tailwind values (`-[...]`)
  in component code; only theme utilities generated from the tokens.
- **Accessible in both themes.** Text ≥ 4.5:1; control edges, focus rings and
  icons ≥ 3:1; light and dark; keyboard support and visible focus everywhere.
- **Responsive.** Mobile-first; only the breakpoints `tablet:` (600px) and
  `desktop:` (1024px); container queries inside components; 44px touch
  targets.
- **Current versions, checked.** Run `npm view <pkg> version` and read the
  current docs before adding a dependency. If a tool's setup differs from
  ARCHITECTURE.md, follow the tool and write an ADR in `docs/adr/`.
- **Git.** One feature branch per piece of work; small conventional commits;
  merge to `main` only when checks pass. Never push, add remotes, publish
  packages, link Vercel projects or change GitHub settings without asking.
- **Secrets.** Never write a token into a file. Use `${NPM_TOKEN}` /
  `GITHUB_TOKEN` references only.
- **Never weaken a check.** Don't disable a test, lint rule or a11y rule to
  make CI pass. If a check fails and can't be fixed cleanly, stop and report.

## Commands

| Command                        | What it does                                                      |
| ------------------------------ | ----------------------------------------------------------------- |
| `pnpm install`                 | Install everything (Node per `.nvmrc`, pnpm per `packageManager`) |
| `pnpm dev`                     | Run Storybook and package watchers                                |
| `pnpm build`                   | Build every package (and Storybook) through Turborepo             |
| `pnpm test`                    | Unit, interaction and accessibility tests                         |
| `pnpm typecheck`               | `tsc --noEmit` in every package                                   |
| `pnpm lint`                    | ESLint (including the Tailwind guards) on the whole repo          |
| `pnpm format` / `format:check` | Prettier                                                          |
| `pnpm sync:design-system`      | Import the design system from the installed plugin (Phase 2)      |
| `pnpm changeset`               | Record a change for the next release                              |
| `pnpm check:package`           | publint, attw and `"use client"` in the built packages            |
| `pnpm test:smoke`              | Install the packed packages into fresh Next.js and Vite apps      |

## Documents to follow

| Task                                         | Follow                                             |
| -------------------------------------------- | -------------------------------------------------- |
| Setting up a machine to install `@rensaar/*` | [`docs/PACKAGE-ACCESS.md`](docs/PACKAGE-ACCESS.md) |
| Releasing a version                          | [`docs/RELEASING.md`](docs/RELEASING.md)           |

## Screenshots in pull requests

A pull request that adds or changes how a component looks or behaves on
screen is not ready for review without screenshots in its description.

- **New component:** screenshots of it.
- **Changed component:** before and after, side by side, of the same story
  at the same width and theme.
- **Which:** each new or changed story at 360, 768 and 1280 px in light, in
  dark at least once, and open states (menus, dialogs, sheets) where they
  are the change.
- **How:** build Storybook from `main` (in a worktree) and from the branch,
  capture each story's `iframe.html` with Playwright at the story's width,
  and look at every image before posting it. Commit them to the
  `pr-assets` branch under `pr-<number>/`, never to `main` or the feature
  branch, and link them in the description by that commit's SHA.

## Package access

Follow [`docs/PACKAGE-ACCESS.md`](docs/PACKAGE-ACCESS.md). The person creates
and pastes the token; never ask for it, read it, print it or write it to a
file. The only checks to run print `set`/`empty` and a package version.

## Releasing

Follow [`docs/RELEASING.md`](docs/RELEASING.md) step by step. Ask before
pushing `main`, merging the "Version packages" pull request or changing a
GitHub setting; never publish from this machine.

## Definition of done (ARCHITECTURE §14)

A component is done when:

1. It matches the design system (brand book, tokens, `bundle.css`
   reference) in both themes.
2. It uses only theme utilities: no arbitrary values, no literals.
3. It has stories for every variant, state, theme and viewport
   (360 / 768 / 1280).
4. Interaction and unit tests pass; axe passes; contrast passes.
5. It has docs: autodocs plus usage and dos and don'ts.
6. It is exported from the package entry and its own subpath.
7. It has a changeset.
8. Its pull request shows screenshots: new, or before and after.
