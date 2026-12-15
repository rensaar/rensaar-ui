# 0013. A lint rule keeps design values in the tokens

- Status: accepted
- Date: 2026-12-15

## Context

Removing Tailwind's defaults stops `bg-blue-500`. It doesn't stop
`bg-[#1f6db9]`, `style={{ padding: 12 }}` or `z-50`. The same mistakes happen
in the apps, where version 1 had no check.

## Decision

`@rensaar/eslint-config` ships one rule, `rensaar/no-literals`, in two
presets: `library()` for `@rensaar/ui` and its stories, `app()` for apps. It
reports:

- arbitrary Tailwind values (`p-[13px]`, `w-(--x)`)
- colours, and lengths or times in px, rem or ms
- steps off the 4px grid (`p-7`)
- raw ramps (`bg-brand-600`)
- numbers Tailwind accepts with no token behind them (`z-50`, `duration-200`)
- raw numbers in style objects
- in apps only, a component's own measurements (`max-w-dialog-width-md`)

`0` is allowed, and so are selectors in brackets (`[&_svg]:block`).

The plan also named Stylelint. Neither the library nor the stories contain
handwritten CSS, so it would have nothing to check. Two tests cover the rest:
known-bad code in the rule's own tests proves that it fails, and another proves that every class
used in a component exists in the theme. The second catches misspelt names,
which Tailwind ignores silently.

## Consequences

- A missing value means adding a token, not an exception. There are no
  `eslint-disable` comments for this rule in the library.
- An app that writes its own CSS files is not checked there.
