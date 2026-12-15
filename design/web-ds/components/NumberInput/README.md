# NumberInput

A number field with − and + buttons, for small whole-number steps.

## Rules
- The buttons are addons (`.rw-addon-btn`) at both ends: − on the left, + on the right, `control-md` square, on `color-bg-muted` like other addons, `color-state-hover` on hover. A unit sits between the value and +.
- Use buttons only where people step by one or two (modules per string, inverters per block). For free values (capacity, pitch, tilt) use UnitInput without buttons.
- The buttons are out of the tab order (`tabindex="-1"`); the field takes arrow keys (Shift = ×10) and the value is clamped on blur, with an error under the field if it was out of range. A button disables at its limit.
- 44 px tall on touch, like every field.
