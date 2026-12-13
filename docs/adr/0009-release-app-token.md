# 0009. The release workflow acts as a GitHub App

- Status: accepted
- Date: 2026-12-13
- Amends: [0007](0007-packaging-and-release.md) (permissions)

## Context

ADR 0007 had `changesets/action` open the "Version packages" pull request
with `GITHUB_TOKEN`. GitHub starts no workflows for events that
`GITHUB_TOKEN` causes, so CI and Storybook never ran on that pull request
and its required checks waited forever. Every release needed a person to
close and reopen it by hand.

## Decision

- A GitHub App, `rensaar-release`, owned by the `rensaar` organisation and
  installed on `rensaar-ui` only, with Contents and Pull requests set to read
  and write and no webhook.
- `release.yml` makes a short-lived token for it with
  `actions/create-github-app-token` (Client ID in the `RELEASE_APP_CLIENT_ID`
  variable, private key in the `RELEASE_APP_PRIVATE_KEY` secret) and passes
  it to `changesets/action` as `github-token`. The action pushes through the
  GitHub API with that token, so the pull request, its commits, the tags and
  the releases are the App's, and GitHub runs workflows for them.
- Publishing to GitHub Packages still uses `GITHUB_TOKEN`
  (`packages: write`). The job's own `GITHUB_TOKEN` drops to
  `contents: read`, and the repo no longer needs "Allow GitHub Actions to
  create and approve pull requests".

## Alternatives

- **A personal access token** in a secret: simpler, but tied to one
  person, expires, and makes every release look like theirs.
- **Closing and reopening by hand** (the old way): works, but is an easy
  step to forget, and nothing else in the release needs a person.

## Consequences

- If the App is uninstalled or its key is revoked, the Release run fails at
  "Token as the release App"; nothing is published. Generate a new key on
  the App's page and replace the secret.
