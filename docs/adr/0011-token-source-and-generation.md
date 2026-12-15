# 0011. One token file in the W3C format, everything else generated

- Status: accepted
- Date: 2026-12-15
- Supersedes: [0003](0003-tokens-and-theme-build.md)

## Context

A design value has to reach CSS, Tailwind, TypeScript, `tailwind-merge`, the
lint rule, Storybook and the artifact. Written by hand in each, they drift.

## Decision

1. **Format.** `tokens.json` follows the W3C Design Tokens format (`$value`,
   `$type`, `$description`), in three tiers: primitive, semantic, component.
   Token names are v3.2's.
2. **Themes.** `$value` is the light value; the dark one sits beside it in
   `$extensions["com.rensaar.mode"].dark`. One token, both values, one place to
   review. Two files per theme would let a token exist in one and not the
   other.
3. **Generated, committed, compared.** `pnpm tokens` writes the CSS variables
   (`--rw-*`), typed constants, Tailwind theme, class names for
   `tailwind-merge`, the lint rule's token lists and the artifact files.
   `pnpm tokens:check` fails CI if any is out of date.
4. **Tailwind gets no colour ramps.** `brand-600` exists as a CSS variable for
   the semantic tokens to point to, but there is no `bg-brand-600`. Tailwind's
   own defaults are removed, so `bg-blue-500` and `md:` produce nothing.
5. **Text styles** are Tailwind utilities (`text-heading-1`). The type classes
   in v3.2's CSS are written only to the artifact.
6. **Fonts** ship in `@rensaar/tokens`, beside the CSS that declares them:
   Inter, JetBrains Mono, and Hind for Devanagari.
7. **A bare `border` draws a hairline.** Tailwind's default is the text colour,
   which draws a near-black line whenever the colour is forgotten.

## Consequences

- Adding a token is one edit and one command; the diff shows every effect.
- Generated files are excluded from Prettier so the check is byte for byte.
- Design tools that read the W3C format can read the file; they ignore our
  extensions.
