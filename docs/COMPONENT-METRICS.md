# Component measurements not in the tokens

The design system's `bundle.css` sets a few component measurements as plain
numbers rather than tokens. The library may only use theme utilities
generated from the tokens, so each one is drawn with the nearest token. The
differences are all under 2px. They are listed here for brand review.

If the brand wants them exact, add them to the design system as tokens (as
1.3 did for the blueprint corner marks), sync, and switch the utilities
below to the new tokens.

| Component | `bundle.css`                                    | Library     | Token used                        | Difference     |
| --------- | ----------------------------------------------- | ----------- | --------------------------------- | -------------- |
| Button    | `gap: 6px` (label to icon)                      | `gap-2`     | `space-2` 6.8px                   | +0.8px         |
| Button    | `padding-inline: calc(space-3 × 1.2)` = 12.24px | `px-4`      | `space-4` 13.6px                  | +1.36px        |
| Tag       | `padding: 3px 10px`                             | `py-1 px-3` | `space-1` 3.4px, `space-3` 10.2px | +0.4px, +0.2px |
| Tag       | `letter-spacing: 0.02em`                        | none        | `caption` has no tracking         | −0.02em        |

Values that are already tokens, or derived from them, are used directly: the
button's `space-2` vertical padding, the 36px icon button (`target-min`), the
44px touch size (`target-touch`) and every colour.
