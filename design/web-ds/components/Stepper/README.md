# Stepper

Progress through a multi-step flow (onboarding, a project wizard).

## Rules
- Three to five steps with one-word names, in a `nav` with an `aria-label`. The current step has `aria-current="step"`.
- **Done:** a check on `color-brand`. **Current:** the number with a halo. Let people go back to done steps.
- **Open or locked.** A step that can be opened is a `button` (or a link); a step that cannot is not.
  - **Open:** the circle as drawn, solid. Its label underlines on hover, and on touch its target is `target-touch`.
  - **Locked:** the circle has a dashed `color-border-strong` edge and no fill, the number in `color-text-muted`. So open and locked differ by shape, not by colour alone, and a phone with no hover still tells them apart. It has `aria-disabled="true"`, and its name says why: "Review, locked until the steps before it are done".
  - Done steps are always open. Whether a step after the current one is open is the app's rule.
- **Below 600 px of width** (`container: rw`), only the current step shows its label, on its own line below the circles, aligned to the start. The other labels stay in the page for screen readers. Five steps then fit at 360 px with room between the circles.
