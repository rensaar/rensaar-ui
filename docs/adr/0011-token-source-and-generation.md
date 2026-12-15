# 0011. Tokens in the W3C format, generated from the pinned design system

- Status: accepted
- Date: 2026-12-15
- Supersedes: [0003](0003-tokens-and-theme-build.md)

## Context

A design value has to reach CSS, Tailwind, TypeScript, `tailwind-merge`, the
lint rule and Storybook. Written by hand in each, they drift.

## Decision

1. **Source.** `pnpm tokens` reads `design/web-ds/tokens.json`, the pinned
   design system's own list (ADR 0010), and writes everything below. The
   generator holds names and rules, such as a token's tier and its Tailwind
   name, and never a token's value.
2. **Format.** Our `packages/tokens/src/tokens.json` follows the W3C Design Tokens format (`$value`,
   `$type`, `$description`), in three tiers: primitive, semantic, component.
   Token names are the design system's. Where it says
   a colour is a step of a ramp, ours points to that step.
3. **Themes.** `$value` is the light value; the dark one sits beside it in
   `$extensions["com.rensaar.mode"].dark`. One token, both values, one place to
   review. Two files per theme would let a token exist in one and not the
   other.
4. **Generated, committed, compared.** `pnpm tokens` writes that file, the CSS variables
   (`--rw-*`), typed constants, Tailwind theme, class names for
   `tailwind-merge` and the lint rule's token lists.
   `pnpm tokens:check` fails CI if any is out of date. A test compares every value with
   the design system's own `tokens.css`, which this repo doesn't write.
5. **Tailwind gets no colour ramps.** `brand-600` exists as a CSS variable for
   the semantic tokens to point to, but there is no `bg-brand-600`. Tailwind's
   own defaults are removed, so `bg-blue-500` and `md:` produce nothing.
6. **Text styles** are Tailwind utilities (`text-heading-1`).
7. **Fonts** ship in `@rensaar/tokens`, beside the CSS that declares them:
   Inter, JetBrains Mono, and Hind for Devanagari.
8. **A bare `border` draws a hairline.** Tailwind's default is the text colour,
   which draws a near-black line whenever the colour is forgotten.

## Consequences

- A new design version is one import and one command; the diff shows every
  effect.
- Generated files are excluded from Prettier so the check is byte for byte.
- Design tools that read the W3C format can read the file; they ignore our
  extensions.
