# SiteNav

The marketing site's top navigation: logo, product links, sign in, one primary call to action.

## Rules
**Minimal variant** for public pages of an app that aren't marketing (a shared report, a status page): logo, Help and Sign in only, always glass. This replaces the old `Nav` component.

Sticky, `topbar-height` (56px). Transparent over the hero at the very top (`is-top`), glass (`rw-glass`) after 8px of scroll. Below `bp-desktop` the links fold into a menu button (`rw-site-menu-btn`) that opens a navigation Sheet. One primary button only ("Start free").
