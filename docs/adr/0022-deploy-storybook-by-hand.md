# 0022. Storybook deploys by hand, like the team's other sites

- Status: accepted
- Date: 2026-12-16
- Amends: [0007](0007-packaging-and-release.md)

## Context

ADR 0007 wrote a deploy job into `storybook.yml`: once a Vercel project was
linked, every push to `main` would deploy Storybook to production and every
pull request would get a preview. The job never ran, because no project was
linked.

The team's other Vercel sites (`solarlayout_desktop_docs`, the tutor-central
apps, `solarlayout-substation`, `ssl-licences`) all deploy one way. The
project is imported from GitHub. Its `vercel.json` sets
`git.deploymentEnabled: false`, so a push deploys nothing. A manual workflow,
started from the Actions tab with an environment chosen from a dropdown, runs
`vercel pull`, `vercel build` and `vercel deploy --prebuilt`. A second way of
deploying, in this repository alone, would confuse the team.

Storybook needs one environment. It is for the team, behind Vercel's
deployment protection, and there is nothing to try out on a staging copy
first.

## Decision

- Storybook deploys only through `.github/workflows/deployment.yml`, started
  by hand, from `main`, to the GitHub environment `Production`. It is the
  desktop docs workflow with Staging removed.
- `apps/storybook/vercel.json` turns Git deploys off and tells Vercel how to
  build from the monorepo: install with pnpm, build `@rensaar/storybook`
  through Turborepo, publish `storybook-static`. The Vercel project's root
  directory is `apps/storybook`; the Vercel CLI runs from the repository root.
- `storybook.yml` keeps building Storybook for every pull request and for
  `main`, and keeps the build as an artifact for 14 days. It no longer
  deploys.
- The Vercel CLI version is pinned in the workflow, like every other tool.
- `VERCEL_TOKEN` is a secret of the `Production` environment, which allows
  `main` only, so a run from another branch cannot read it. `vercel build`,
  which runs the repository's own code, gets no token.
- Storybook is published at `storybook.rensaar.com`. Vercel Authentication
  covers All Deployments: Standard Protection, the default, protects each
  deployment's own address but leaves the production addresses open.
- After deploying, the workflow checks that the new deployment and both
  production addresses send a visitor who isn't signed in to Vercel's
  sign-in, and fails otherwise.

## Consequences

- Merging to `main` does not update the published Storybook; someone runs
  Deploy. The README's Deployment section says how.
- No pull request previews. A reviewer who wants to see a branch's Storybook
  downloads the `storybook-static` artifact or runs `pnpm dev`.
- The workflow needs the GitHub environment `Production` with the secret
  `VERCEL_TOKEN`, and the repository variables `VERCEL_ORG_ID` and
  `VERCEL_PROJECT_ID`.
