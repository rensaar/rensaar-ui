# 0021. A token may point at its own tier or a lower one

- Status: accepted
- Date: 2026-12-16

## Context

The token file has three tiers: primitive, semantic and component
([ADR 0011](0011-token-source-and-generation.md)). The generator let a token
point only at a lower tier, a rule that lived in the code and in no ADR. Until
design system v3.23 every alias was a semantic colour pointing at a ramp step,
so the rule never stopped anything.

v3.23 adds `color-border-elevated`, which in light is `{color-border}`: one
semantic colour defined as another. The design system's format allows an alias
of any colour token that exists, and its own `tokens.css` writes it as
`var(--color-border)`. The W3C Design Tokens format allows a token to point at
any other. Our rule rejected it, so `pnpm tokens` failed.

Copying the value in would have worked today, but it would lose what the alias
says: that the elevated border is the border. A later change to `color-border`
would then need the design system to change both.

## Decision

- A token may point at a token in its own tier or a lower one.
- It may never point at a higher tier: a semantic token never depends on a
  component token, and a primitive never depends on anything.
- Aliases may not form a loop. The generator fails and names the loop.
- The design system's format allows `{other-token}` for colours only. It
  becomes a full reference, `{semantic.color.other-token}` or
  `{primitive.color.other-token}`, in `packages/tokens/src/tokens.json`, and
  `tokens.css` writes it as `var(--rw-other-token)`, as the design system does.
- One place follows aliases and checks these rules: the model
  (`packages/tokens/build/model.ts`).

## Consequences

- The generated files keep the design system's aliases, so they match its own
  `tokens.css` and follow the token they point at.
- An alias that points up, at a missing token, or round a loop fails
  `pnpm tokens`.
- Tests that compare our values with the design system's `tokens.css` follow
  its `var()` aliases to the value.
