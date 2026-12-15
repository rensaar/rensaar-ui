# 0020. Each behaviour is tested once, in the layer that can see it

- Status: proposed
- Date: 2026-12-16

## Context

The architecture asked for every variant, in both themes, at three widths, as a
story. Every story is also a test. So the same content was tested again and
again at other widths with nothing new checked, unit tests repeated what stories
already checked in a real browser, and many unit tests compared class names,
which repeats the code.

We planted about 1,500 small faults, one at a time, and recorded which tests
noticed ([rensaar/rensaar-ui#53](https://github.com/rensaar/rensaar-ui/issues/53)).
The copies caught nothing that another test did not. More than half of the
faults were not caught at all.

## Decision

- [`docs/TESTING.md`](../TESTING.md) is the testing strategy. People and agents
  read it before they write, change or remove a test.
- The design is still compared at 360, 768 and 1280px in both themes, by a
  person, with screenshots (ADR 0014). That no longer needs a tested story for
  each width.
- A width story is a test only if it checks what that width changes.
- Stories that repeat another one stay in Storybook, marked `!test`.
- Component tests never check class names.

## Consequences

- Fewer tests, and each one has a reason to fail.
- `!test` also takes a story out of the axe run. It is allowed only where
  another tested story has the same content.
- A fault that shows only at a width nobody wrote a check for is found by the
  person who compares the screenshots, not by a test.
