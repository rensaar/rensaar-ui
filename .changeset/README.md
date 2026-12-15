# Changesets

Every change to a published package adds a changeset:
`pnpm changeset`, pick the packages and the bump, and write one line a
consumer of the library would understand.

- **major**: a new generation of the Web Design System. A breaking API change
  within the same major version needs an ADR and a migration note.
- **minor**: a new component, token or option.
- **patch**: a fix.

On `main`, the release workflow opens a "Version packages" pull request
that applies every pending changeset. Merging it publishes to GitHub Packages.
The full process: [`docs/RELEASING.md`](../docs/RELEASING.md).
