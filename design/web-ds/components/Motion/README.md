# Motion

Motion explains what happened — something appeared, moved or was pressed — quickly and quietly.

## Tokens
- `duration-instant` 50ms press · `duration-fast` 100ms hover colour and shadow · `duration-base` 160ms menus, popovers, tooltips, switch thumb · `duration-slow` 240ms dialogs, drawers, toasts · `duration-slower` 360ms mobile sheets and marketing reveals.
- `ease-standard` for change in place, `ease-enter` (decelerate) for arrivals, `ease-exit` (accelerate) for departures, `ease-spring` (small overshoot) for small things only.

## Patterns (ready-made classes)
`rw-anim-menu` (scale 0.96 → 1 + fade from the trigger corner), `rw-anim-dialog` (8px rise + fade), `rw-anim-toast` (rise with spring), `rw-anim-fade`. Interactive cards lift 2px on hover.

## Rules
Animate opacity and transform only. Exits are faster than entrances. Never animate layout, colour of large areas, or anything on scroll in the app. Under `prefers-reduced-motion` movement becomes a plain fade and buttons don't move.
