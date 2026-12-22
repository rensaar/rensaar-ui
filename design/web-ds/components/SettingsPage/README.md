# SettingsPage

A settings page: tabs across the top, then sections with a 280px description column on the left and a card of fields on the right; each card saves on its own.

## Saving
- **A page with more than 1 section that saves on its own:** a section's Discard and Save changes appear only while that section has unsaved changes, as its card footer (`.rw-save-footer`), with "Unsaved changes" at the start. A section with nothing to save shows no footer, so the page never shows several main buttons with nothing to do. Here, Workspace details has unsaved changes and Export defaults has none.
  - The footer enters with `rw-enter-up`, and at once with reduced motion. Focus stays where it is.
  - Discard puts the section back as last saved, and the footer goes. After Save changes, a Toast says it was saved and the footer goes.
  - Leaving the page with unsaved changes in any section asks first, in a Dialog.
- **A page with 1 section, or one form that saves as a whole:** keep Save visible, disabled until there is a change, or use the StickySaveBar (Plant parameters).
- **Switches and other controls that apply at once** (Notifications) have no Save.
- A footer with other actions (Plan: View invoices, Upgrade plan) always shows.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
