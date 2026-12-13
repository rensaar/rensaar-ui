# 0008. The registry token line lives in the user `.npmrc`

- Status: accepted
- Date: 2026-12-13

## Context

ARCHITECTURE §11.2 and the README put both lines in the app's committed
`.npmrc`:

```
@rensaar:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

pnpm (12.5.1 here) does not expand environment variables in a project's
`.npmrc` for `_authToken`: it ignores the setting and prints a warning,
because a cloned repository could otherwise send the token to a registry it
controls ([pnpm docs, `.npmrc`](https://pnpm.io/npmrc)). On a developer's
machine nobody noticed, since PACKAGE-ACCESS also puts the line in
`~/.npmrc`. The reference app's CI had no `~/.npmrc` and got 401 from GitHub
Packages with the `NPM_TOKEN` secret set (13 Dec 2026). A local install with
only the project `.npmrc` failed the same way, and passed with the line in
a user `.npmrc`.

## Decision

- An app's committed `.npmrc` holds only
  `@rensaar:registry=https://npm.pkg.github.com`.
- The `_authToken` line, naming `${NPM_TOKEN}`, lives in the user
  `~/.npmrc`: set up once per machine by PACKAGE-ACCESS, and in CI written
  by a step before the install:

  ```yaml
  - name: Registry token for @rensaar
    run: echo '//npm.pkg.github.com/:_authToken=${NPM_TOKEN}' >> ~/.npmrc
  ```

  The file holds the variable's name, never the token.

- Vercel: the same line written to the build's `~/.npmrc` before the
  install. To be confirmed when the reference app's Vercel project exists.

pnpm also documents `pnpm config set` and `pnpm_config_*` environment
variables for CI. The user `.npmrc` is used because it is the same setup as
a developer's machine and it was tested.

## Consequences

- ARCHITECTURE §11.2, the README and PACKAGE-ACCESS are updated to match.
- Apps that copied the old two-line `.npmrc` keep working where the user
  `~/.npmrc` also has the line, and should drop the second line.
