# FormSection

Groups of fields with a heading and a short description: the SettingsPage layout as two components, `FormSection` and `FormRow`.

## Anatomy
`.rw-form-section` → `.rw-form-section-head` (`h2` at `font-size-lg`, semibold; one line in `color-text-muted`) and `.rw-form-section-body` (fields at `space-5` apart, `container-prose` wide at most). `FormRow` (`.rw-form-row`) puts 2 fields side by side.

## Rules
- From 1024 px the head is a left column at `settings-aside-width` and the body sits beside it; below, the head sits above the body. Sections are `space-8` apart with a `color-border` line between them.
- A row holds at most 2 fields and stacks below 600 px (container width). Use it for fields that belong together (value and unit system, from and to); never to save space.
- Inside a Card (SettingsPage), the body is the card and the save buttons are its footer. In a page form (Plant parameters), sections share one StickySaveBar.
- The heading names the group in a word or two; the description says what the group affects, not how to fill it in.
