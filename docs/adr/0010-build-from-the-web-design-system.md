# 0010. The Web Design System is the source of truth; this repo builds from a pinned copy

- Status: accepted
- Date: 2026-12-15

## Context

Version 1 implemented Rensaar's print design system on the web: square
corners, corner marks and a condensed typeface. It suited letterheads better
than product screens. Rensaar now has a separate Web Design System for apps and
the marketing site, kept as an artifact on claude.ai. Its owner is Arun Patra.

Version 1 also took its values from a Claude plugin, so two places could
disagree. One of them has to decide.

## Decision

- **The artifact decides.** This repo implements it and never defines it.
  Nothing is built that isn't drawn there first.
- **A pinned copy.** `design/web-ds/` holds the version we build from: its
  values, brand book, component cards and assets. `pnpm design:import` replaces
  the whole folder; nobody edits it by hand. `design/web-ds.json` names the
  version and holds a checksum. One folder, not one for each version, so a new
  version shows as a diff in its pull request. Git has the earlier ones.
- **Values are generated** from that copy (ADR 0011). No value differs from the
  design system, and nobody edits a token here.
- **When something is missing, stop and ask** for a design change: a value, a
  look, a variant or a component. So too when a new version fails our contrast
  check. The design system's owner answers with a new version.
- **The library decides** what has no look: keyboard behaviour, screen-reader
  text, prop names, and fixes that don't change how something looks. It reports
  them.
- **When sources disagree:** brand book, then tokens, then the component's
  card, then ARCHITECTURE.
- The print system and its plugin are out of scope. Decks, documents and
  stationery still use them.

## Consequences

- A design fix takes two steps: a new version of the design system, then an
  import here.
- The copy leaves out the design system's screenshots and viewer, about 19 MB a
  version. Comparisons use the cards themselves (ADR 0014).
- Version 1's Blueprint and Duotone components are removed.
