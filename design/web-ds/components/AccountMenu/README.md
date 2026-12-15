# AccountMenu

The avatar menu at the right end of the top bar.

## Rules
- Opens from the avatar button, aligned to its right edge, at `account-menu-width`.
- Head: avatar, name, email (not a menu item, not focusable). Then Profile, Settings, Plan and billing; then the icon-only ThemeSwitch, Keyboard shortcuts (hidden on touch-only devices) and Help centre; Sign out last, on its own.
- The workspace lives in the WorkspaceSwitcher, not here. Sign out is never `--danger`: it loses nothing.
- Arrow keys move through the items and into the theme buttons; Escape closes and returns focus to the avatar. On phones the same list opens as a bottom sheet.
