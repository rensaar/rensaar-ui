# Changing a design value

Every colour, size, shadow and timing is written once, in
[`packages/tokens/src/tokens.json`](../packages/tokens/src/tokens.json). The
CSS, the Tailwind theme, the TypeScript constants, the lint rule and
Storybook's Foundations pages are generated from it.

## Change or add a value

1. Edit `tokens.json`.
2. Run `pnpm tokens`, then `pnpm check:contrast`.
3. Look at the result in Storybook, in both themes.
4. Commit the source and the generated files together, with a changeset: minor
   for a new token, patch for a fix.

## How a token is written

```json
"color-border-control": {
  "$type": "color",
  "$value": { "colorSpace": "srgb", "components": [0.5176, 0.5373, 0.5608], "hex": "#84898f" },
  "$description": "Edges of things you type into or tick.",
  "$extensions": {
    "com.rensaar.mode": { "dark": { "colorSpace": "srgb", "components": [0.4314, 0.4549, 0.4784], "hex": "#6e747a" } },
    "com.rensaar.changed": { "from": { "light": "#888d93", "dark": "#6b7177" }, "why": "3:1 on every ground." }
  }
}
```

- `$description` says what the value is for. It appears in Storybook.
- `com.rensaar.mode` holds the dark value, when it differs.
- `com.rensaar.changed` is needed when the value is not the one in the approved
  v3.7 reference. Use `"from": null` for a new token. A test fails without it,
  and the owner approves the change.

## Which tier

| Tier      | Put it here when                      | Name it after                    |
| --------- | ------------------------------------- | -------------------------------- |
| Primitive | It is a step of a raw scale. Rare.    | The scale: `brand-600`           |
| Semantic  | More than one component could use it  | Its purpose: `color-text-muted`  |
| Component | It is one component's own measurement | The component: `dialog-width-md` |

Try an existing semantic token first. Point to another token with
`{primitive.color.brand-600}` rather than repeating its value.

Most tokens get a utility by themselves:
[ARCHITECTURE §6.2](ARCHITECTURE.md) has the pattern. If yours needs a
different one, change `packages/tokens/build/generate.ts`. A new colour pair
needs a line in `packages/tokens/build/contrast.ts`.

## Republishing the design-system artifact

The artifact on claude.ai is a copy for people who don't use this repo. After
a token change is merged, a person uploads the two files in
`packages/tokens/artifact/` to it. They are in the artifact's own format.
