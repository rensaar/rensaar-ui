# @rensaar/eslint-config

Keeps design values in one place. It reports a colour, size, duration or layer
written by hand in an app, and names the token to use instead.

```js
// eslint.config.js
import { app } from "@rensaar/eslint-config";

export default [/* your config, */ app()];
```

To check the app's CSS files too, add `css()` (ESLint 9.7 or later). It reads the values, `@apply` and
the widths in `@media` and `@container`; use `@variant tablet` for those. Give
your JavaScript configs `files`, or ESLint runs their rules on the CSS as well.

```js
import { app, css } from "@rensaar/eslint-config";

export default [/* your config, */ app(), css()];
```

To report a class that the theme doesn't have, add `classes()`. Tailwind writes
no CSS for a misspelt or removed class, and says nothing. Name the CSS file that
imports Tailwind and the theme:

```js
import { app, classes } from "@rensaar/eslint-config";

export default [
  /* your config, */ app(),
  classes({ root: import.meta.dirname, theme: "app/globals.css" }),
];
```

It reads `className`, `cn()` and `cva()`. It can't see a class kept in a constant
of another name, so write classes where they are used.

`app()` takes the files to check; the default is every JavaScript and
TypeScript file except tests. `library()` is for `@rensaar/ui` itself.
