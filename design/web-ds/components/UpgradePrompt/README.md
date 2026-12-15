# UpgradePrompt

What a person sees when they reach a feature their plan doesn't include.

## Rules
- **Inline** (`.rw-upgrade`) is the default: it sits where the feature would be (a panel, a tab, an empty state), says what the feature does in the product's words, and says what their plan does include. Upgrade to Pro (primary) and Compare plans (secondary).
- **Members who can't change the plan** see the same card with one action, "Ask <admin> to upgrade", which sends the admin a request. Never show them a button they can't use.
- **Dialog** only when the person chose a locked action from a menu or shortcut: the title names the feature, three benefits from the Pricing card, the price per seat and the seat count, then Not now / Upgrade to Pro.
- Locked items stay visible in menus with a `Pro` badge (`rw-badge--brand`); choosing one opens the dialog.
- Never block or hide work the person already has, never count down, never nag: one prompt per action, no prompt on page load. Prices and plan names come from billing, never hard-coded.
