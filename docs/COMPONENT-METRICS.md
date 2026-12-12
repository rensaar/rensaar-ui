# Component measurements not in the tokens

The design system's `bundle.css` sets a few component measurements as plain
numbers rather than tokens. The library may only use theme utilities
generated from the tokens, so each one is drawn with the nearest token. The
differences are small (the largest is the radio dot, 2.4px). They are listed
here for brand review.

**Decision (2026-12-13):** they become component tokens in the design system
(1.4), as 1.3 did for the blueprint corner marks. Once 1.4 is synced, each
row below switches to its new token and leaves this table.

| Component         | `bundle.css`                                            | Library                      | Token used                                                         | Difference                        |
| ----------------- | ------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------ | --------------------------------- |
| Button            | `gap: 6px` (label to icon)                              | `gap-2`                      | `space-2` 6.8px                                                    | +0.8px                            |
| Button            | `padding-inline: calc(space-3 × 1.2)` = 12.24px         | `px-4`                       | `space-4` 13.6px                                                   | +1.36px                           |
| Tag               | `padding: 3px 10px`                                     | `py-1 px-3`                  | `space-1` 3.4px, `space-3` 10.2px                                  | +0.4px, +0.2px                    |
| Tag               | `letter-spacing: 0.02em`                                | none                         | `caption` has no tracking                                          | −0.02em                           |
| Field             | label `margin-bottom: 5px`                              | `mb-1`                       | `space-1` 3.4px                                                    | −1.6px                            |
| Field             | help and error `margin-top: 5px`, error icon `gap: 5px` | `mt-1`, `gap-1`              | `space-1` 3.4px                                                    | −1.6px                            |
| Input             | `padding: 6px 10px`                                     | `py-2 px-3`                  | `space-2` 6.8px, `space-3` 10.2px                                  | +0.8px, +0.2px                    |
| Textarea          | `min-height: 90px`                                      | `rows={3}`                   | three lines of `input-text` plus padding, about 81px               | about −9px                        |
| Radio             | label `gap: 8px`                                        | `gap-2`                      | `space-2` 6.8px                                                    | −1.2px                            |
| Radio             | dot `16px`                                              | `size-4`                     | `space-4` 13.6px                                                   | −2.4px                            |
| Radio             | dot edge `1.5px`                                        | `border`                     | 1px                                                                | −0.5px                            |
| Radio             | checked ring `inset 4px`                                | `inset-ring-3`               | 3px, scaled to the smaller dot                                     | −1px                              |
| Segmented control | `padding: 7px 12px`                                     | `py-2 px-4`                  | `space-2` 6.8px, `space-4` 13.6px                                  | −0.2px, +1.6px                    |
| Segmented control | label to icon `gap: 6px`                                | `gap-2`                      | `space-2` 6.8px                                                    | +0.8px                            |
| Card              | meta icon to text `gap: 6px`                            | `gap-2`                      | `space-2` 6.8px                                                    | +0.8px                            |
| Table             | `.table-wrap > .table { min-width: 480px }`             | none                         | no width token; cells that must not wrap carry `whitespace-nowrap` | table may get narrower than 480px |
| Navigation        | mobile links row `scrollbar-width: none`                | none                         | not a token; the row scrolls with its scrollbar showing            | scrollbar visible                 |
| Dialog            | `width: min(440px, 100%)`                               | `w-full tablet:max-w-tablet` | `container-tablet` 600px                                           | +160px from tablet up             |

Values that are already tokens, or derived from them, are used directly: the
button's `space-2` vertical padding, the 36px icon button (`target-min`), the
44px touch size (`target-touch`) and every colour.
