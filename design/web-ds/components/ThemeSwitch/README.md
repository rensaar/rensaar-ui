# ThemeSwitch

Choose System, Light or Dark.

## Rules
- A SegmentedControl with three buttons, always in this order: System, Light, Dark (`monitor`, `sun`, `moon`). System follows the device and is the default.
- With words on the Appearance settings row. Icons only inside the AccountMenu and the site footer, where each button has an `aria-label` and a tooltip.
- The choice applies at once (no Save) and is remembered per device. Set `data-theme` on the root; never animate the switch between themes.
