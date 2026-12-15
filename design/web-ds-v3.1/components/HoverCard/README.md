# HoverCard

A preview of a person or project, shown when people hover or focus its name.

## Rules
- The trigger is a real link with a dotted underline (`.rw-hover-trigger`); clicking it still goes to the page.
- `.rw-hovercard` (`popover-width`, `shadow-lg`, `radius-lg`) opens after 400 ms of hover or on keyboard focus, and closes 200 ms after the pointer leaves both the link and the card, so people can move into it.
- Contents: a header (avatar or icon tile, name, one line of context, an optional status badge), at most three facts as an `.rw-dl`, and at most two actions.
- It only previews and has no dialog role. Its buttons are for the pointer; keyboard users reach the same actions on the page the link opens, which must offer all of them.
- Never on touch: a tap follows the link.
