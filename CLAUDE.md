# Rensaar UI: standing rules for Claude Code

This repo is the home of the Rensaar Web Design System: the shared React
component library for every Rensaar web app (`@rensaar/tokens`, `@rensaar/ui`,
`@rensaar/eslint-config`) and its Storybook. How it is built:
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). The plan for version 2:
[`docs/V2-BUILD-BRIEF.md`](docs/V2-BUILD-BRIEF.md).

## The design system is the source of truth

The Rensaar Web Design System is an artifact owned by Arun Patra:
<https://claude.ai/artifact/ApMiN8r1YYvGEfjHJNvBpE>. This repo implements it and never defines it
([ADR 0010](docs/adr/0010-build-from-the-web-design-system.md)).
`design/web-ds/` is a pinned copy of one version, named in `design/web-ds.json`.
Read the pinned copy, not the live artifact: the live one may be newer than
what the library builds from. Design questions go to Arun, who takes them to
Claude Design; a new version arrives as a downloaded bundle to import.

| What                                 | Where                                                                |
| ------------------------------------ | -------------------------------------------------------------------- |
| The rules                            | [`design/web-ds/README.md`](design/web-ds/README.md), the brand book |
| Every value                          | `design/web-ds/tokens.json` ([`TOKENS.md`](docs/TOKENS.md))          |
| What each component should look like | `design/web-ds/components/<Name>/`                                   |

- Before building or restyling a component, read the brand book's section on
  it, and its card: the preview, the README and its styles in
  `components/bundle.css`. Match the card; don't copy its CSS.
- **Precedence:** brand book > tokens > the component's card >
  `docs/ARCHITECTURE.md` > your own judgement. If the card and the brand book
  disagree on something new, stop and ask.
- **Missing from the design system** (a value, a look, a variant or a
  component)? Stop and ask for a design change. Don't add it here.
- **A decision that belongs to the design system** (how something looks, a
  default, which variants exist, a token's name or value, whether a token
  stays) is not made here, even when the code could make it. Stop, flag it to
  Arun, and draft the message for Claude Design: the problem and the evidence,
  as questions, without proposing the answer.
- Never edit `design/web-ds/` or a generated file. A new version comes in with
  `pnpm design:import`, then `pnpm tokens` ([`TOKENS.md`](docs/TOKENS.md)).
- Rensaar's print design system (decks, documents, letterheads) does not apply
  here, and neither does its Claude plugin.

## Rules

- **No app components.** A component belongs here only if an unrelated product
  could use it unchanged. One that knows a product lives in that product's
  repository ([ADR 0024](docs/adr/0024-app-components-live-in-the-app.md)).
- **Nothing invented.** Every colour, font, size, space, radius, shadow and
  duration comes from a token. No other logo, no emoji. If something is missing, stop
  and ask for a design change (ARCHITECTURE §8.4).
- **No literals.** No hex, rgb, px, ms or arbitrary Tailwind values (`-[...]`)
  in components or stories. `rensaar/no-literals` enforces it, with no
  exceptions.
- **No differences from the design system.** If a new version fails the
  contrast check, stop and ask for a design fix.
- **Accessible in both themes.** Text ≥ 4.5:1. Focus ring, icons, chart series
  and checkbox, radio and switch edges ≥ 3:1. Text fields, selects and textareas
  may rest at about 1.7:1 and must reach ≥ 3:1 on hover and focus, always with a
  visible label (ADR 0015); only search fields may go without one (ADR 0016).
  Keyboard support and visible focus everywhere.
- **Responsive.** Mobile-first; only the breakpoints `tablet:` (600px),
  `desktop:` (1024px) and `wide:` (1280px); container queries where a component
  can sit in a narrow column; 44px touch targets, 24px with a mouse.
- **Current versions, checked.** Run `npm view <pkg> version` and read the
  current docs before adding a dependency. If a tool's setup differs from
  ARCHITECTURE.md, follow the tool and write an ADR in `docs/adr/`.
- **Git.** One feature branch per piece of work; small conventional commits;
  merge to `main` only when checks pass. Never push, add remotes, publish
  packages, link Vercel projects or change GitHub settings without asking.
- **Secrets.** Never write a token into a file. Use `${NPM_TOKEN}` /
  `GITHUB_TOKEN` references only.
- **Tests: read [`docs/TESTING.md`](docs/TESTING.md) first.** Every time, before
  you write, change or remove any test or story, and before you brief another
  agent to. Test each behaviour once, in the layer that can see it; see it fail
  before you trust it; never check class names; never copy a story for another
  width or theme.
  A hook in `.claude/settings.json` repeats the main rules whenever a test or
  story is about to change; keep it.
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
| `pnpm lint`                    | ESLint, including `rensaar/no-literals`, on the whole repo        |
| `pnpm format` / `format:check` | Prettier                                                          |
| `pnpm design:import <folder>`  | Replace `design/web-ds/` with the version named in `web-ds.json`  |
| `pnpm tokens`                  | Regenerate everything that comes from `design/web-ds/`            |
| `pnpm tokens:check`            | Fail if a generated file is out of date                           |
| `pnpm check:contrast`          | Measure every documented colour pair in both themes               |
| `pnpm changeset`               | Record a change for the next release                              |
| `pnpm check:package`           | publint, attw and `"use client"` in the built packages            |
| `pnpm test:smoke`              | Install the packed packages into fresh Next.js and Vite apps      |

## Documents to follow

| Task                                            | Follow                                             |
| ----------------------------------------------- | -------------------------------------------------- |
| A missing design value, or a new design version | [`docs/TOKENS.md`](docs/TOKENS.md)                 |
| Writing, changing or removing a test or story   | [`docs/TESTING.md`](docs/TESTING.md)               |
| Adding a component                              | [`CONTRIBUTING.md`](CONTRIBUTING.md)               |
| Setting up a machine to install `@rensaar/*`    | [`docs/PACKAGE-ACCESS.md`](docs/PACKAGE-ACCESS.md) |
| Releasing a version                             | [`docs/RELEASING.md`](docs/RELEASING.md)           |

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

1. It matches its design card in light and dark, at 360, 768 and 1280px,
   compared side by side.
2. It uses only theme utilities: no arbitrary values, no literals.
3. It has stories for every variant and state, and a `Card` story.
4. Its tests follow [`docs/TESTING.md`](docs/TESTING.md) and pass; axe passes;
   contrast passes.
5. It has docs: autodocs plus usage and dos and don'ts.
6. It is exported from the package entry and its own subpath.
7. It has a changeset.
8. Its pull request shows screenshots: new, or before and after.
