# StatCard

One headline number with its label and change.

## Anatomy
`.rw-card.rw-stat` → `.rw-stat-label` (13px muted), `.rw-stat-value` (`figure-xl`, tabular numerals), `.rw-stat-meta` with a `.rw-delta--up|--down` and the comparison period.

## Rules
- Indian grouping and currency: `₹ 4,82,500`, lakhs and crores where the audience expects them.
- Up is green only when up is good; for costs, swap the modifiers.
- Four across on wide screens (`rw-grid--4`), two on tablets and on phones (compact padding below `bp-tablet`). Keep values short enough to fit half a phone width (`1.84 GWp`, `₹ 4.8 L`); a value that can't, takes a full row (`rw-grid--2` or a single card).
