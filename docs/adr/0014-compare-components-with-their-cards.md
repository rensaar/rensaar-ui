# 0014. Components are compared with their design cards by eye

- Status: accepted
- Date: 2026-12-15

## Context

Each component has an approved card: a static HTML preview in
`design/web-ds-v3.1/components/`. We need to know that the React component
looks the same. A pixel threshold was considered.

## Decision

- Every component with a card has a `Card` story that shows the same content.
- The card and the story are captured side by side with Playwright, in light
  and dark, at 360, 768 and 1280px, and a person looks at every pair.
- There is no pixel threshold. The cards and the stories differ on purpose:
  the contrast fixes, real form controls and accessible markup all move
  pixels. A threshold loose enough to allow those would miss a wrong shadow.
- Pull requests show the images, from the `pr-assets` branch, linked by commit.

## Consequences

- A later change that shifts a pixel is caught only by a reviewer. Once 2.0 is
  approved, its own screenshots could become the baseline for an automatic
  comparison; that needs its own decision.
