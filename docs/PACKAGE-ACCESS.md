# Reading `@rensaar` packages on a developer machine

`@rensaar/tokens` and `@rensaar/ui` are private packages on GitHub Packages.
GitHub Packages asks for a token even to download, so every machine that
installs them (to work on an app, or on the reference app) needs this setup
once. Written for developers and for Claude Code helping one: follow the
steps in order.

CI and Vercel use a secret instead; see "CI and Vercel" at the end and
ARCHITECTURE §11.2.

## What you end up with

- A GitHub **classic personal access token with only `read:packages`**,
  kept in the operating system's secret store (the macOS Keychain), never in
  a file.
- An `NPM_TOKEN` environment variable that every new shell reads from the
  Keychain.
- One line in `~/.npmrc` that refers to `${NPM_TOKEN}` by name.

Each app repo's own `.npmrc` (committed, no token in it) maps the `@rensaar`
scope to GitHub Packages, and nothing else:

```
@rensaar:registry=https://npm.pkg.github.com
```

The `_authToken` line belongs in `~/.npmrc` only. pnpm ignores
`${NPM_TOKEN}` in a project's `.npmrc`, because a cloned repo could
otherwise send your token to a registry it controls (ADR 0008).

## Before you start

- Your GitHub account must be able to read the packages: a member of the
  `rensaar` organisation, or of its read-only `ui-consumers` team for app
  developers in other organisations (ARCHITECTURE §11.2).
- Use a token made for this only. Don't reuse the token of your `gh` login:
  it carries `repo` and more, far beyond downloading packages.

## 1. Create the token

At <https://github.com/settings/tokens/new> (Settings → Developer settings →
Personal access tokens → Tokens (classic)):

- **Note:** what and where, e.g. `rensaar packages read (laptop)`.
- **Expiration:** 90 days is a sensible default; repeat step 2 when it
  expires.
- **Scopes:** tick **`read:packages` only**.

Generate it and copy it: GitHub shows it once. Fine-grained tokens don't work
with the npm registry of GitHub Packages; it has to be a classic token.

## 2. Store it in the Keychain (macOS)

```sh
security add-generic-password -a "$USER" -s npm-github-packages -w
```

It asks for the token; paste it (nothing shows) and press Enter, twice if it
asks again. To replace an expired token later, add `-U`:

```sh
security add-generic-password -U -a "$USER" -s npm-github-packages -w
```

Linux: store it with your secret store (`secret-tool`, `pass`) and read it the
same way in step 3. Windows: a user environment variable `NPM_TOKEN` set from
your password manager.

## 3. Load it into every new shell

Add one line to `~/.zshrc` (single quotes, so the command is written, not
run):

```sh
echo 'export NPM_TOKEN="$(security find-generic-password -a "$USER" -s npm-github-packages -w 2>/dev/null)"' >> ~/.zshrc
```

## 4. Point npm and pnpm at it

```sh
echo '//npm.pkg.github.com/:_authToken=${NPM_TOKEN}' >> ~/.npmrc
```

Again single quotes: `~/.npmrc` holds the variable's **name**, never the
token. pnpm and npm read it from the environment when they run.

## 5. Check it

Open a **new** terminal tab (or run `source ~/.zshrc` in an open one), then:

```sh
[ -n "$NPM_TOKEN" ] && echo set || echo empty
npm view @rensaar/ui version --registry=https://npm.pkg.github.com
```

The first prints `set`; the second prints the latest version (e.g. `1.0.0`).
The machine is ready: `pnpm install` in any app that uses the packages now
works.

## When it doesn't work

| What you see                                                                                | Why, and what to do                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `E401 Unauthorized … unauthenticated: User cannot be authenticated with the token provided` | Most often the shell was open before step 3, so `NPM_TOKEN` is empty. Check with the `set`/`empty` line; open a new tab or `source ~/.zshrc`. If it says `set`, the token is wrong or expired: make a new one (step 1) and replace it (step 2, with `-U`). |
| `E403 Forbidden` or `E404 Not Found` for `@rensaar/…`                                       | The token works but your account can't read the package. Ask an organisation owner for access (see "Before you start").                                                                                                                                    |
| `E404` from `registry.npmjs.org` for `@rensaar/…`                                           | The app's `.npmrc` lacks the `@rensaar:registry=` line, so the package manager looks on npmjs.com. Add that line to the app's `.npmrc`.                                                                                                                    |
| E401 in CI (or on a machine without step 3) while `NPM_TOKEN` is set                        | The `_authToken` line is only in the app's `.npmrc`, where pnpm ignores `${NPM_TOKEN}`. Put it in the user `~/.npmrc` (in CI, a step that writes it there; see "CI and Vercel").                                                                           |
| An editor or GUI app fails to install while the terminal works                              | Apps started from the Dock don't read `~/.zshrc`. Start the editor from a terminal, or run the install in its integrated terminal.                                                                                                                         |
| `gh api …/packages/…` returns 403 "needs read:packages"                                     | Unrelated to installing: that is your `gh` login's scopes. Only needed to inspect packages from the terminal: `gh auth refresh -h github.com -s read:packages`.                                                                                            |

## CI and Vercel

Never a personal token from a developer machine.

- **GitHub Actions in a `rensaar` repo:** give that repo read access in each
  package's settings (Package settings → Manage Actions access) and use
  `GITHUB_TOKEN`.
- **Apps in other organisations, and the reference app's CI:** the machine
  account's classic `read:packages` token as the `NPM_TOKEN` secret, and a
  step before the install that writes the auth line to the runner's own
  `~/.npmrc` (the line names `${NPM_TOKEN}`; it never holds the token):

  ```yaml
  - name: Registry token for @rensaar
    run: echo '//npm.pkg.github.com/:_authToken=${NPM_TOKEN}' >> ~/.npmrc
  ```

- **Vercel:** `NPM_TOKEN` as an environment variable of the project, and the
  same line written to the build's `~/.npmrc` before the install (for
  example in the project's install command). Not yet tried on a Vercel
  build.

The details are in ARCHITECTURE §11.2.

## Rules for Claude Code

- The person creates, pastes and replaces the token, in GitHub and at the
  `security` prompt. Claude Code never asks for it in chat, never types it,
  never reads it from the Keychain or the environment, and never writes it
  into any file. Files hold `${NPM_TOKEN}` only.
- Claude Code may give the commands above for the person to run, and may run
  the two checks in step 5, which print `set`/`empty` and a version, never
  the token.
- Never read the terminal while the person is pasting a token.
- Changing a repository secret, a package's access or a Vercel variable is a
  GitHub or Vercel setting: ask first.
