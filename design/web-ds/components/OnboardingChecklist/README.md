# OnboardingChecklist

The first-run list that takes a new workspace to its first exported layout.

## Anatomy
`.rw-onboarding` (`checklist-width`) → a header (title, "2 of 5 done", Hide) with an `.rw-progress` bar → an ordered list of `.rw-task`s: a round mark, the title, a time estimate, and for the current task (`is-current`, `aria-current="step"`) a short description with one primary action and one alternative.

## Rules
- Five tasks at most, each finished by doing the real thing in the product, never by ticking a box. Tasks complete themselves when the product sees them happen, and the mark fills with `color-success` and a tick.
- Exactly one task is current: the first one not done. Other rows are links (`a.rw-task`, with a hover) only when the app gives them an address; otherwise they are plain rows with no hover. Done tasks stay in the list in `color-text-muted`; they are not struck through.
- The card sits at the top of Home until it is finished or hidden. Hidden, it becomes the `.rw-setup-pill` in the top bar: a progress ring and "Setup · 2 of 5". When everything is done, the card says so once and then removes itself.
- Each task's time estimate is honest and short ("2 min"). Done tasks announce "Done:" before their name for screen readers.
- Never block the product behind the checklist.
