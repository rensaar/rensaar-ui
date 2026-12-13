# Releasing `@rensaar/tokens` and `@rensaar/ui`

How a change becomes a published version on GitHub Packages. Written for the
people who maintain this library and for Claude Code working in this repo:
follow the steps in order. A step marked **Ask first** means Claude Code
stops and asks the user in chat, and acts only on a clear yes for that one
step.

The decisions behind this process are in ARCHITECTURE §11 and ADRs 0007 and 0009.

## How it works

![Release flow: you merge a feature pull request; the Release workflow creates a token for the rensaar-release App, which opens "Version packages"; CI and Storybook run on it; you merge it; the workflow publishes and the App pushes tags and creates GitHub releases.](images/release-flow.svg)

Gray steps are a person, purple steps are GitHub Actions, teal steps are the
`rensaar-release` GitHub App (ADR 0009).

1. Every change to a package carries a **changeset**: a small file in
   `.changeset/` naming the packages and the bump.
2. On every push to `main`, the **Release** workflow
   (`.github/workflows/release.yml`) opens or updates, as the
   `rensaar-release` App, a pull request titled **"Version packages"**,
   from the branch `changeset-release/main`. It applies every pending
   changeset: new versions in `package.json`, new entries in each
   `CHANGELOG.md`, and deletes the changeset files.
3. **Merging that pull request** is the release. The Release workflow runs
   again on `main`, finds no pending changesets, and publishes every package
   whose version is not on GitHub Packages yet. It then pushes a tag per
   package (`@rensaar/ui@1.2.0`) and creates a GitHub release for each.

Nothing is published by pushing a feature, only by merging the "Version
packages" pull request.

## Versions

The major version is the Rensaar Design System's version: `1.x.y` is design
system V1 (ARCHITECTURE §11.1).

| Bump  | When                                                                                    |
| ----- | --------------------------------------------------------------------------------------- |
| major | A new design system version (V2 → `2.0.0`). Never for anything else without an ADR.     |
| minor | A new component, token, prop, option or subpath; a design system minor (1.9 → 1.10).    |
| patch | A fix that changes no API: a bug, a style matching the design system again, a docs fix. |

A breaking change to the API within the same design system version needs an
ADR and a migration note in the changeset, and the user's approval first.

When a pull request touches both packages, one changeset can name both. The
two packages version separately.

## 1. Every change: add a changeset

On the feature branch, before merging:

```sh
pnpm changeset
```

Pick the packages, the bump, and write the summary. The summary goes into the
CHANGELOG word for word, so write it for someone who uses the library: what
they can now do or what changed for them, with the component and its subpath.
Claude Code can write the file directly instead of running the prompt:

```md
---
"@rensaar/ui": minor
---

`Stepper` (`@rensaar/ui/stepper`): steps for a long form, with the done steps
as links back.
```

No changeset is needed for changes that don't reach a published package: the
Storybook app, CI, scripts, docs in `docs/`, or tests only.

Before merging to `main`, the branch must pass what CI runs:

```sh
pnpm check:design-system-source && pnpm check:generated && pnpm check:contrast
pnpm lint && pnpm format:check && pnpm typecheck
pnpm test && pnpm build
pnpm check:package    # publint, attw, "use client" in the built files
pnpm test:smoke       # pack, install into fresh Next.js and Vite apps, build both
```

`pnpm changeset status` lists what the next release will contain.

## 2. Push `main` — **Ask first**

```sh
git push origin main
```

Three workflows run: **CI**, **Storybook** and **Release**. Check them:

```sh
gh run list --branch main --limit 3
```

All three must succeed. Release opens or updates the "Version packages" pull
request:

```sh
gh pr list --head changeset-release/main
```

## 3. Review the "Version packages" pull request

```sh
gh pr view <number>
gh pr diff <number>
```

Check:

- Each package's new `version` is what the changesets add up to (the largest
  bump per package wins).
- Each `CHANGELOG.md` entry reads correctly; fix a summary by editing the
  changeset on `main`, not the pull request. Release rewrites the pull request
  on every push.
- No package is in it that shouldn't be. `@rensaar/storybook` is private and
  never versioned.

## 4. Wait for its checks

CI and Storybook run on the "Version packages" pull request like on any
other (they did on the first release, 13 Dec 2026):

```sh
gh pr checks <number> --watch
```

Every check must pass before the merge. The Release workflow opens the pull
request as the `rensaar-release` GitHub App, so its checks start by
themselves. If none appear after a few minutes, check that the App is still
installed on this repo and that the `RELEASE_APP_CLIENT_ID` variable and
`RELEASE_APP_PRIVATE_KEY` secret are set (Settings > Secrets and variables >
Actions), and look at the Release run's "Token as the release App" step.

## 5. Merge it — **Ask first**; the user decides

Merging publishes. Only on the user's explicit go-ahead for this release:

```sh
gh pr merge <number> --merge
```

Then watch the Release run on `main`:

```sh
gh run list --workflow Release --limit 1
gh run watch <run id> --exit-status
```

## 6. Confirm the release

```sh
gh api "orgs/rensaar/packages/npm/tokens/versions" -q '.[0].name'
gh api "orgs/rensaar/packages/npm/ui/versions" -q '.[0].name'
gh release list --limit 4
git fetch --tags && git tag --list '@rensaar/*' | tail -4
```

The package commands need the `read:packages` scope on `gh`
(`gh auth refresh -h github.com -s read:packages`). Without it, the Release
run's log lists what it published, under "Successfully published". The
newest versions must match the merged pull request. Then pull `main`
locally: it now has the versions and changelogs.

Apps move to the new version by hand (`pnpm add @rensaar/ui@^x.y.z`). pnpm
waits a day before installing a new version, so each app exempts our own
packages in its `pnpm-workspace.yaml` and can take a release on its day:

```yaml
minimumReleaseAgeExclude:
  - "@rensaar/*"
```

Every other package still waits a day. The reference app
(`rensaar-ui-ref-impl-app`) moves first and is the release smoke test: if its
update fails, so would a real app's.

## When something goes wrong

| What happened                                                     | What to do                                                                                                                                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Release fails at "Token as the release App"                       | The App is uninstalled, or the variable or secret is missing or its key revoked: see "One-time setup". The user generates a new key on the App's page.                                                                   |
| Release fails before publishing (install, build, `check:package`) | Fix it on a branch, merge, push `main`. Release runs again.                                                                                                                                                              |
| Publish fails partway (one package out, one not)                  | Re-run the failed Release run (`gh run rerun <run id> --failed`). Changesets skips versions already on the registry.                                                                                                     |
| A published version is broken                                     | Don't delete it. Fix forward: a changeset with a patch bump, then release again. Only a leaked secret or similar justifies deleting a version, and that is the user's call: apps may already have it in their lockfiles. |
| The "Version packages" pull request has a merge conflict          | Push `main` again (or re-run Release): it rebuilds the pull request from `main`.                                                                                                                                         |
| No "Version packages" pull request appears                        | `pnpm changeset status` on `main`: no pending changesets means nothing to release.                                                                                                                                       |

## One-time setup

Done on 13 Dec 2026 (ADR 0009). Release acts as the `rensaar-release`
GitHub App, owned by the organisation and installed on this repo only, with
Contents and Pull requests set to read and write and no webhook. Its Client
ID is the `RELEASE_APP_CLIENT_ID` variable and its private key the
`RELEASE_APP_PRIVATE_KEY` secret (Settings > Secrets and variables >
Actions). The user creates and rotates the key; never handle it.

Check the names are set (this prints names only):

```sh
gh variable list && gh secret list
```

Before an app outside this repo installs the packages, give its repository
read access in each package's settings on GitHub (Package settings → Manage
Actions access), or use the token set up in ARCHITECTURE §11.2. Developer
machines are set up as in [`PACKAGE-ACCESS.md`](PACKAGE-ACCESS.md).

## Rules for Claude Code

- Ask before each of: pushing `main`, merging the "Version packages" pull
  request, re-running a Release run, deleting a package version, and changing
  any GitHub setting. One yes covers one step, not the rest of the release.
- Never publish by hand: no `pnpm publish`, `npm publish` or
  `pnpm changeset publish` on this machine. Only the Release workflow
  publishes.
- Never run `pnpm changeset version` on `main` and commit it: the Release
  workflow does that in its pull request. Running it in a throwaway worktree
  to preview a release is fine.
- Never write a token into any file. The workflow's `.npmrc` holds
  `${NODE_AUTH_TOKEN}`, the variable's name.
- Never weaken a check to get a release out. If a check fails, stop and
  report.
- After each step, report what happened with the command output (run ids,
  pull request number, versions), and what the next step is.
