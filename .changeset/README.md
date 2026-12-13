# Changesets

Every change to `@rensaar/tokens` or `@rensaar/ui` adds a changeset:
`pnpm changeset`, pick the packages and the bump, and write one line a
consumer of the library would understand.

- **major**: a new design system version (V2 → `2.0.0`). A breaking API change
  within the same design system version needs an ADR and a migration note
  (ARCHITECTURE §11.1).
- **minor**: a new component, token or option.
- **patch**: a fix.

On `main`, the release workflow opens a "Version packages" pull request
that applies every pending changeset. Merging it publishes to GitHub Packages.
The full process: [`docs/RELEASING.md`](../docs/RELEASING.md).
