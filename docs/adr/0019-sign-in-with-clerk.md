# 0019. Clerk's forms, with our look and no Clerk dependency

- Status: accepted
- Date: 2026-12-15

## Context

Rensaar's apps sign people in with Clerk. Clerk draws the forms itself: the
email address, the code, the Google button and every error. The design system
says how those pages look. Building our own forms would mean owning every step
and error that Clerk already handles.

## Decision

- **Clerk draws the form, we style it.** `@rensaar/ui/clerk` exports
  `clerkAppearance`: a plain object with Clerk's variables set to our tokens
  and Clerk's elements given the library's own classes.
- **`AuthShell` is the page around it:** the lockup, the foot and the product
  panel. It has no title, because Clerk's changes with each step.
- **The library has no Clerk dependency**, not even a peer or a type import.
  The app owns its Clerk packages and passes the object to `ClerkProvider`,
  where TypeScript checks it.
- The card around Clerk's form is taken off on sign-in, sign-up and the choice
  of a workspace only. Clerk's dialogs and menus keep theirs.
- If the library ever needs Clerk's code, that goes in a package of its own
  with Clerk as a peer dependency.

## Consequences

- An app sets one CSS layer order, so that our classes win over Clerk's:
  `@layer theme, base, clerk, components, utilities;`.
- Clerk can rename an element in a new version, and nothing here would notice.
  A unit test holds the list of keys. The reference app's browser tests check
  that each one is on the page with the right values, and run again when Clerk
  is upgraded there.
- Written against `@clerk/ui` 1.47.5. The version the browser tests passed on
  is added here before 2.0.0 is released.
- Storybook has no Clerk. Its sign-in pages draw the form by hand with the same
  classes, so they show the look, not Clerk's behaviour.
