# Design values

Every colour, size, shadow and timing comes from the Rensaar Web Design System,
an artifact on claude.ai: <https://claude.ai/artifact/ApMiN8r1YYvGEfjHJNvBpE>. This repo keeps a pinned copy of it in [`design/web-ds/`](../design/web-ds/) and
generates everything else from that: the W3C token file, the CSS, the Tailwind
theme, the TypeScript constants, the lint rule and Storybook's Foundations
pages. Nobody edits a value here ([ADR 0010](adr/0010-build-from-the-web-design-system.md)).

## A value is missing or wrong

Stop and ask the design system's owner, Arun Patra, who takes the question to
Claude Design, which edits the artifact; the answer comes back as a new
version. Write the question as the problem and its evidence (values,
screenshots, which apps use it), not as a proposed answer.

## Bring in a new version

You need the approved version's folder: the artifact's bundle, downloaded to
your machine (for example `~/Downloads/rensaar-web-design-system-v3.1/`). Check
that its `tokens.json` names the version you expect before you import it; the
import refuses any other.

1. Put its number in [`design/web-ds.json`](../design/web-ds.json).
2. Import it. This replaces `design/web-ds/` and records its checksum:

   ```sh
   pnpm design:import ~/Downloads/<the folder>
   ```

3. Run `pnpm tokens`, then `pnpm check:contrast`. If a pair fails, stop and ask
   for a design fix.
4. Read the diff of `design/web-ds/`. It shows what changed in the values, the
   brand book and the cards. Update the components to match.
5. Look at the result in Storybook, in both themes.
6. Commit the copy and the generated files together, with a changeset. Name
   the version and the artifact's revision in the commit message.

The import reads the bundle's `release.json`, which the design system writes
after each publish. It stops if that file names another version than
`tokens.json`, or if any file it lists has a different SHA-256, and it records
the artifact's revision (`artifactVersion`) in `design/web-ds.json`. It also
stops if the folder's version isn't the one you named. A test fails if a file
in the copy changes in any other way.

## How a token is written

`packages/tokens/src/tokens.json` is generated, in the W3C Design Tokens format:

- `$description` says what the value is for. It appears in Storybook.
- `$extensions["com.rensaar.mode"].dark` is the dark value, when it differs.
- `{primitive.color.brand-600}` points to a ramp step, where the design system
  says a colour equals one.
- `{semantic.color.color-border}` points to another token, where the design
  system writes `{color-border}`. A token may point at its own tier or a lower
  one, never up and never round a loop
  ([ADR 0021](adr/0021-token-aliases.md)).

## Names and rules that live here

The generator holds no token values, only how to use them:

| What                                           | Where                               |
| ---------------------------------------------- | ----------------------------------- |
| Which tier a list of tokens belongs to         | `packages/tokens/build/dtcg.ts`     |
| The Tailwind name of a token                   | `packages/tokens/build/generate.ts` |
| Which colour pairs the contrast check measures | `packages/tokens/build/contrast.ts` |

Most tokens get a utility by themselves:
[ARCHITECTURE §6.2](ARCHITECTURE.md) has the pattern.
