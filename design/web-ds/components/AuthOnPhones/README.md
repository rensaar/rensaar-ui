# AuthOnPhones

SignInPage, SignUpPage and VerifyCodePage in phone-sized frames: the same pages and markup, shown narrow so the small-screen layout can be reviewed here.

## Rules
- Below 1024 px the brand panel is gone and the form is the page: lockup and Help at the top, then the form, then the legal line at the bottom. From 600 px the form is centred in the remaining height; on phones it starts just under the lockup (`space-8` below it), so the on-screen keyboard never covers it.
- Fields, buttons and providers stay full width at `rw-input--lg` and `rw-btn--lg` (both at least `target-touch` tall on touch).
- First and last name stay side by side down to 360 px.
- The page scrolls when the on-screen keyboard is open; the primary button is never hidden under it.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
