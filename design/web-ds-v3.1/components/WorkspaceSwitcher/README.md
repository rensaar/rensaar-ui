# WorkspaceSwitcher

Move between the companies people work for. It sits at the top of the sidebar.

## Anatomy
`.rw-ws-trigger`: a square avatar (the workspace's logo or its initials), the name, the plan and seats, and `chevrons-up-down`. It opens a `.rw-menu.rw-ws-menu` (`workspace-menu-width`) → (from 6 workspaces) a search field, in which case the panel is a dialog holding the search and the menu, since a text field can't sit inside `role="menu"` → workspaces as `menuitemradio`s with role or trial status, the current one ticked → Create a workspace, Join with an invite code → Workspace settings.

## Rules
- Switching keeps people on the same kind of screen when it exists in the new workspace (Projects → Projects); otherwise it opens Home. It never carries a selection across.
- Trials show the days left in the meta line, and in `color-warning-text` in the last 3 days.
- Initials follow the Avatar rule: first letters of the first and last words (Kaveri Green Energy → KE).
- With one workspace the trigger still shows, so Create and Join stay reachable.
- In the collapsed sidebar and on phones, the trigger shrinks to the avatar alone; the menu becomes a bottom sheet on phones.
