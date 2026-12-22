# Banner

A full-width message across the top of the app, above the top bar, about the whole account or product.

## Rules
- One at a time, the most urgent first. Brand (`.rw-banner`) for news, `--warning` for something that will happen, `--danger` for something already blocking. ConnectionBanner uses the Alert look instead because it belongs to the page, not the account.
- One sentence that says what happens and when, then at most one action and, for news only, a dismiss button. Warning and danger banners can't be dismissed until the cause is fixed.
- **The action** is a Button, `rw-btn--secondary rw-btn--sm`, never underlined, also when it is an `a`. A link inside the sentence is underlined. The dismiss is a ghost icon button.
- Text wraps; the action drops under the text below 600 px. `role="alert"` for danger only.
