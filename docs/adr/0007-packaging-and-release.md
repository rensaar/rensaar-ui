# 0007. Package checks and the release workflow

- Status: amended by 0012
- Date: 2026-12-13

> [ADR 0012](0012-versions-follow-the-web-design-system.md) changes what the major version follows.

## Context

Phase 5 packages `@rensaar/tokens` and `@rensaar/ui` for GitHub Packages
(ARCHITECTURE §10 and §11.1). Three things in the current tools differ from
what §11.1 wrote down, or needed a choice it didn't make.

- **Permissions.** `changesets/action` 2 opens the "Version packages" pull
  request itself, so besides `contents: write` and `packages: write` the job
  needs `pull-requests: write`, and the repository must allow GitHub Actions
  to create pull requests (Settings → Actions → General).
- **Type checks for CSS entry points.** `@arethetypeswrong/cli` reports
  "no resolution" for `./theme.css` and `./tokens.css`: they are CSS, with no
  types to find. Every JavaScript entry point resolves, with the
  `esm-only` profile, since the packages are ESM only.
- **The first version.** Both packages are at `0.0.0`; §11.1 says the major
  follows the design system, so the first release must be `1.0.0`.

## Decision

- The release job gets `contents`, `pull-requests` and `packages` write,
  and the repo setting above must be on before the first run.
- `check:package` in each package runs `publint --strict` and
  `attw --pack . --profile esm-only --exclude-entrypoints <the CSS entry>`.
  `@rensaar/ui` also checks that `"use client"` survives the build into
  exactly the modules whose source has it.
- `scripts/smoke-test.ts` packs both packages, installs the tarballs into a
  fresh Next.js app and a fresh Vite app outside the repo, set up as the
  README says, builds both and checks the CSS each produces. CI runs it.
- A `major` changeset takes both packages from `0.0.0` to `1.0.0`; the first
  "Version packages" pull request folds in every changeset since Phase 2.
- `tailwindcss` `^4.1.0` is a peer dependency of `@rensaar/ui`, since
  `theme.css` only works with Tailwind v4.
- pnpm's minimum release age stays on. A tool version newer than a day is not
  used until it is older (the first install used `@arethetypeswrong/cli`
  0.18.5, not the hours-old 0.18.6).

## Consequences

- Publishing uses only the workflow's `GITHUB_TOKEN`; the runner's `.npmrc`
  holds the variable's name, not the token.
- The smoke test needs the network and adds about a minute to CI.
- Storybook's Vercel deploy is written but skipped until a project is linked
  (repository variables `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, secret
  `VERCEL_TOKEN`). Amended by [ADR 0022](0022-deploy-storybook-by-hand.md):
  Storybook deploys only by hand, from the Deploy workflow.
