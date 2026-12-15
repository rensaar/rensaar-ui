---
"@rensaar/ui": patch
---

`clerkAppearance` (`@rensaar/ui/clerk`): text in Clerk's account window, which
`openUserProfile()` opens, is readable in both themes. Badges, the navigation
and the text buttons now have the library's own look. An app with a test that
lists the styled elements needs the new ones: `badge`, `button`,
`formButtonReset`, `profileSectionPrimaryButton`, `menuButton`,
`avatarImageActionsUpload`, `navbarButton` and `navbarButtonIcon`.
