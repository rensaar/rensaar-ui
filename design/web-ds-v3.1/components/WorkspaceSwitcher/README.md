# WorkspaceSwitcher

Move between the companies people work for. It sits at the top of the sidebar.

## Anatomy
`.rw-ws-trigger`: a square avatar (the workspace's logo or its initials), the name, the plan and seats, and `chevrons-up-down`. It opens a `.rw-menu.rw-ws-menu` (`workspace-menu-width`) → search (shown from 6 workspaces) → workspaces as `menuitemradio`s with role or trial status, the current one ticked → Create a workspace, Join with an invite code → Workspace settings.

## Rules
- Switching keeps people on the same kind of screen when it exists in the new workspace (Projects → Projects); otherwise it opens Home. It never carries a selection across.
- Trials show the days left in the meta line, and in `color-warning-text` in the last 3 days.
- With one workspace the trigger still shows, so Create and Join stay reachable.
- In the collapsed sidebar and on phones, the trigger shrinks to the avatar alone; the menu becomes a bottom sheet on phones.
