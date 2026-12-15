# Scripts

| Command               | What it does                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm design:import`  | `import-design-system.ts`: replaces the pinned copy of the design system with a new version                                         |
| `pnpm check:contrast` | `check-contrast.ts`: measures every documented colour pair in both themes                                                           |
| `pnpm test:smoke`     | `smoke-test.ts`: packs the packages, installs them in new Next.js and Vite apps, builds both and opens every Storybook page in them |

`pnpm tokens` and `pnpm tokens:check` live in
[`packages/tokens/build`](../packages/tokens/build); see
[`docs/TOKENS.md`](../docs/TOKENS.md).
