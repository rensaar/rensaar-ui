---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

`SkipLink` (`@rensaar/ui/skip-link`, design system 1.13): the "Skip to content" link, hidden until a keyboard reaches it, for pages with the top `Nav`. Put it first, before the header, with `<main id="main" tabIndex={-1}>`; `href` and the words can be changed. `AppShell` now renders the same component, with no change to its behaviour. The tokens package records the design system 1.13 import (no token changed).
