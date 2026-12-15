# 0010. This repo owns the Web Design System

- Status: accepted
- Date: 2026-12-15

## Context

Version 1 implemented Rensaar's print design system on the web: square
corners, corner marks and a condensed typeface. It suited letterheads better
than product screens. Rensaar now has a separate Web Design System, v3.5, for
apps and the marketing site. Version 1 also imported its values from a Claude
plugin, so a colour could only change outside the repo that used it.

## Decision

- `packages/tokens/src/tokens.json` is the only place a web design value is
  written. The rules are in [`docs/brand-book.md`](../brand-book.md).
- `design/web-ds-v3.1/` holds the approved reference, frozen byte for byte:
  a preview of each component to compare against. A new version gets a new
  folder.
- The published design-system artifact is a mirror. `pnpm tokens` writes its
  files to `packages/tokens/artifact/`, and a person republishes it.
- The print system and its plugin are out of scope. Decks, documents and
  stationery still use them.
- When sources disagree: brand book, then tokens, then the component's
  reference card, then ARCHITECTURE. A value may differ from v3.5 only with
  the owner's approval, and the reason is recorded in the token itself
  (`com.rensaar.changed`).

## Consequences

- A design change is a pull request here, with a diff, checks and a review.
- The artifact can fall behind until someone republishes it.
- Version 1's Blueprint and Duotone components are removed.
