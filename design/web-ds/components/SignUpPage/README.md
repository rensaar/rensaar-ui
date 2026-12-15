# SignUpPage

Create an account: Google, or first name, last name and email, then the email code.

- **Sign-in methods follow the Clerk instance.** The target app, SolarLayout Groundmount, signs in and signs up with an email code and Google (Google still has to be switched on in its Clerk instance; Microsoft may follow and would stack under Google). No passwords, no enterprise SSO. Draw nothing for a method the instance doesn't have.
- **Clerk renders the form.** The apps sign in with Clerk. Our part is the page shell (`.rw-auth`: lockup, form column, brand panel, legal line) and the look of Clerk's `<SignIn />` / `<SignUp />` inside it, set through Clerk's `appearance` prop from `clerkAppearance`, a plain object exported by `@rensaar/ui/clerk` — the library itself has no Clerk dependency (see the brand book, "Sign-in with Clerk"). The card shows the target look; don't rebuild Clerk's form or flow.
- **Layout:** `.rw-auth` → `.rw-auth-main` (lockup and Help; the form column at `auth-form-width`, centred; legal footer) and, from 1024 px, `.rw-auth-panel`: `color-bg-inverse` with the CTA band's glow (brand from the top, teal at the lower right); an eyebrow, the product statement in `display-sm`, three points with icon tiles, and the byline. No drawing or screenshot until a real one is approved; when one is, it goes under the points, cropped by the panel's bottom edge. Below 1024 px the panel is gone and the form is the page.
- **Fields** are `rw-input--lg`; the primary action is a full-width `rw-btn--lg`. Labels always show.
- **Providers** (Google) are full-width secondary buttons above the email form, split by `.rw-auth-or` (`socialButtonsVariant: 'blockButton'`, `socialButtonsPlacement: 'top'`). The square in the cards is a placeholder: use each provider's official mark as its brand guidelines require, at `icon-lg`.
- **Errors** are Clerk's, shown under the field at fault. Put any wording changes in Clerk's `localization` prop, in the company voice, never by editing Clerk's markup.
- **Panel copy** is a product statement, never a testimonial unless it is a real, attributed customer quote.
- **Titles are Clerk's.** Clerk's header stays visible, styled as this card's `h1` and lede, with our words set through `localization`; it follows Clerk's own steps (email, code, choose a workspace, errors) and knows the address the code went to. The shell has no title of its own, and there is no step bar.
- First and last name are required (the Groundmount instance requires both), side by side on one row.
- The error shown is the target look for Clerk's field errors: under the field, `color-danger-text`, in plain words.
- Organizations are on in Clerk and every user must be in one; Clerk creates a first workspace automatically after sign-up. Clerk's own organization screens, where used, get the same appearance.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
