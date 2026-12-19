---
"@rensaar/eslint-config": minor
---

The new `classes()` preset reports a class the theme doesn't have, such as a misspelt or removed one, which Tailwind ignores without a word: `classes({ root: import.meta.dirname, theme: "app/globals.css" })`. Nothing changes until you add it.
