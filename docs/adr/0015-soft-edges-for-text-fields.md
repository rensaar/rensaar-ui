# 0015. Text fields rest on a soft edge

- Status: accepted
- Date: 2026-12-15

## Context

Every control edge had to reach 3:1 against its surface. On forms with many
fields that drew a heavy grid of boxes. Version 3.2 of the Web Design System,
approved by the owner, softens the edge of text fields.

## Decision

- Text fields, selects, textareas and their add-ons rest on
  `color-border-field`: about 1.7:1 in both themes. A faint
  lift, `shadow-field-rest`, helps them read as objects.
- They reach 3:1 or more on hover (`color-border-control`) and on focus
  (`color-focus-ring`). An input group darkens as a whole.
- Every one of them has a visible label. The label is what makes the soft edge
  acceptable: it says that a field is there without relying on the edge. Search
  fields are the one exception
  ([ADR 0016](0016-accepted-accessibility-exceptions.md)).
- Checkboxes, radios, switches, focus rings, icons and chart series stay at
  3:1 or more. So does the edge of an invalid field.
- `pnpm check:contrast` checks fields on hover and on focus, and does not check
  `color-border-field`.

## Consequences

- This is an exception to our own rule, made on purpose. It isn't a precedent
  for other controls.
- On a touch screen there is no hover, so a field reaches 3:1 only when focused.
  The owner accepts that: the label, the lift and the focus ring carry it. Don't
  add a stronger resting edge for touch.
- Any other field without a visible label breaks the rule. A placeholder is not a label.
