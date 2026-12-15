# @rensaar/eslint-config

Keeps design values in one place. It reports a colour, size, duration or layer
written by hand in an app, and names the token to use instead.

```js
// eslint.config.js
import { app } from "@rensaar/eslint-config";

export default [/* your config, */ app()];
```

`app()` takes the files to check; the default is every JavaScript and
TypeScript file except tests. `library()` is for `@rensaar/ui` itself.
