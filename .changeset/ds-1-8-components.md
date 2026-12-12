---
"@rensaar/ui": minor
---

Components from Rensaar Design System 1.8:

- `AppShell` and its parts (`@rensaar/ui/app-shell`): the frame of an app
  with several sections. A sidebar on the ground behind a hairline, sticky
  as the page scrolls, the rail of icons from 600 to 1023px (`collapsed` and
  `expanded` change that) and a sheet over the scrim below 600px, opened
  from the header's menu button. `AppShellHeader`, `AppShellTitle` and
  `AppShellBody` (the `<main>` landmark) complete it.
- `Stepper` (`@rensaar/ui/stepper`): numbered squares joined by hairlines for
  a task of several screens; done steps can link back.
- `DropZone`, `FileList` and `FileItem` (`@rensaar/ui/file-upload`), with
  `formatFileSize`: a blueprint drop zone with a "Choose files" button, and
  file rows with progress, done and error states.
- Table extras: `TableSortHeader` (sortable column headers with
  `aria-sort`), `TableSelectCell` and `TableRow selected` (row selection),
  `BulkBar` and `BulkBarAction` (the deep steel bar of actions for chosen
  rows) and `TableWrap sticky` (a header that stays in view).
