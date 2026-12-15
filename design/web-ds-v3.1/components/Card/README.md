# Card

The container for a group of related content on a page.

## Anatomy
`.rw-card` (white `color-surface`, `color-border` hairline, `radius-md`, `shadow-sm`) holding `.rw-card-header` (title, description, actions), `.rw-card-body` (padding `space-5`) and an optional `.rw-card-footer` on `color-bg-subtle`.

## Variants
`rw-card--interactive` lifts to `shadow-md` on hover — use when the whole card is a link. `rw-card--flat` drops the shadow for cards nested in other surfaces.

## Don't
Nest cards in cards, colour a card's left border, or put a primary button in every card on a page.
