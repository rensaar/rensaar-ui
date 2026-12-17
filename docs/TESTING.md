# Testing strategy

**Read this before you write, change or remove any test or story.** It applies
to people and to AI agents.

The aim is a small, fast suite that fails when something breaks for a person
using the library, and only then. A test that can't fail, or that fails when
nothing broke, costs time on every run and hides the tests that matter.

## Before you add a test

Answer these in order. Stop at the first "no".

1. **What breaks for someone if this goes wrong?** If you can't say it in one
   sentence, don't write the test.
2. **Is it ours?** Don't test React, the browser, Radix, Recharts, Tailwind or
   TypeScript. Test what we add to them.
3. **Is it already tested?** Search the component's unit tests and stories
   first. Extend the test that is there rather than adding another.
4. **Which layer can see it?** Use the table below. Test it there, once.
5. **Have you seen it fail?** Break the code on purpose, watch the test fail,
   then put the code back. A test nobody has seen fail is not done.

## Where each thing is tested

| What can go wrong                                                                | Where it is tested                                                                       |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Logic: parsing, formatting, dates, state, what is sent to a form                 | Unit test, `packages/ui/src/components/<Name>/<Name>.test.tsx`                           |
| What the app is told: callbacks, controlled values, timers, storage              | Unit test                                                                                |
| Focus, keyboard, pointer, menus and dialogs opening and closing                  | Story with a `play` function                                                             |
| Size, colour, position, overflow, what a width changes                           | Story with a `play` function that measures it                                            |
| Accessibility rules                                                              | axe, which runs by itself on every tested story                                          |
| Colour contrast                                                                  | `pnpm check:contrast`, and axe                                                           |
| Handwritten design values                                                        | The `rensaar/no-literals` lint rule                                                      |
| Generated files out of date                                                      | `pnpm tokens:check`                                                                      |
| Exports, types, `"use client"`, installing the packages, the pages in a real app | `pnpm check:package` and `pnpm test:smoke`                                               |
| Whether it looks like the design card                                            | A person, with screenshots ([ADR 0014](adr/0014-compare-components-with-their-cards.md)) |
| What a map draws: fills, lines, hatches, markers, labels                         | A person, with screenshots                                                               |

Unit tests run in jsdom, which has no layout and does not load our CSS. It
can't see a size, a colour, a hidden element or a breakpoint. Stories run in
Chromium, which can. Tests run in no other browser.

A map draws on a canvas, where no check in a story can see it. In December
2026 we planted four faults in what the map draws, and no test noticed any of
them. Look at the map instead; don't add checks of its pixels.

**One behaviour, one test.** If a story already opens the dialog, presses
Escape and checks the focus, a unit test of the same thing is a copy.

## The same result everywhere

- **No test depends on speed, the clock or the machine.** It gives the same
  result on a fast laptop and on CI's slow one, with or without your own
  environment settings. One that can't is not a test: change it or remove it.
- **No test uses the network,** or real map data. CI has no imagery and no key.
  Maps in stories draw made-up shapes on the plain ground, and a person looks
  at real imagery on their own machine.

## Unit tests

- **Act and check as a person would:** find things by role and name, click,
  type, and check what is shown, announced or reported.
- **Never check a class name.** No `toHaveClass`, `className` or `classList`.
  It repeats the code, fails when a class is renamed and passes when the style
  is wrong. Measure the result in a story instead:

  ```tsx
  // No: it passes even if the theme has no such colour.
  expect(badge).toHaveClass("bg-success-subtle");

  // Yes, in a story's play function:
  await expect(getComputedStyle(badge).backgroundColor).toBe(
    rgb("color-success-subtle"),
  );
  ```

  The exception is code whose output is class names: `cn`, the theme build and
  the check that each class exists.

- **No snapshots.**
- **No test that only renders** and checks that something is there. Every story
  already does that.
- **Don't wait for real time.** Use fake timers, or wait for the condition.

## Stories

A story has two jobs, and most do only the first: to **show** a state to people,
and to **test** it. Every story is a test unless you say otherwise, because it
is rendered and checked with axe in both themes.

- Write one story for each variant and state that looks or behaves differently,
  and a `Card` story for the comparison with the design card.
- **Don't copy a story to show it at another width or in another theme.** Use
  the toolbar in Storybook, and set the width when you take screenshots.
- **A width story must check what that width changes:** the sheet instead of the
  menu, the stacked buttons, nothing running off the screen. It pins the width
  with `atMobile`, `atTablet` or `atDesktop`, and measures the change in `play`.
- **Never pin the theme to test it.** Every tested story already runs in light
  and dark, except map stories (see Speed). A story that pins one runs twice and gives the same result both
  times.
- **A story that only shows something another story already tests is not a
  test.** Keep it if it helps people, and mark it:

  ```tsx
  export const Tablet = meta.story({
    tags: ["!test"],
    render: All,
    globals: atTablet,
  });
  ```

  Never use `!test` to get past a failure. It is only for a story whose content
  and checks are already tested by another one.

## What `pnpm lint` checks for you

- `testing/no-class-checks` fails a component test or story that checks a class
  name.
- `testing/no-story-copies` fails a tested story that repeats another one or pins
  a theme, and a `!test` story that no other tested story covers. A story at one
  width never stands in for the story at the normal width.

Neither can tell whether a test is worth having. That is still your job.

## Speed

- If a test needs more than a second, find out why before you merge it.
- Never raise a time limit to make a test pass. The slow part is the problem.
- **The test step has a budget of 5 minutes** on CI, for every package
  together. When a change takes it over, make the tests faster or fewer before
  you merge it; don't raise the budget.
- A story file that draws a `SiteMap` has `tags: ["map"]` in its meta. Those
  stories run after the others, one page at a time, because a headless browser
  draws maps on the processor and slows every test beside it. A `!test` story
  can't go in such a file: the tag would run it.
- Map stories run in light only. A map story's checks give the same result in
  either theme, and `pnpm check:contrast` measures the map's colours in both.
  Only a story tagged `in-dark` also runs in dark: `ImageryNotLoaded`, which
  has the most of the map's controls on show. Don't tag another without a fault
  that only it would catch.
- A map story that only shows a state, and checks nothing, goes in a file whose
  meta is `tags: ["!test"]` and has no `"map"` tag, as `MapStates.stories.tsx`
  does.
- Before a story presses or drags on a map, wait for `isDrawn()` from
  `map-play.ts`. CI takes seconds to draw a new map, and until then there is
  nothing to press.
- A story that times out keeps running, and presses its keys in the next one. When
  several fail together, start with the first.
- Before you push a change to a map or its stories, run them as a slow machine
  would. None may come near its time limit. On a Mac:

  ```bash
  taskpolicy -b pnpm --filter @rensaar/storybook exec vitest run --project "storybook-maps-*"
  ```

- Build expensive things, such as the stylesheet, once for each file, not once
  for each test.

## Changing and removing tests

- **A failing test is right until you have shown otherwise.** Never delete,
  skip or loosen it to get a passing run.
- When a behaviour changes, change its test in the same commit.
- To remove a test, name in the pull request the test that still covers the
  behaviour, or say why nobody needs it covered. Then break the code and show
  that the other test fails.
- **A fixed bug gets one test,** in the layer where the bug could be seen. It
  must fail without the fix.
- A test that fails now and then is broken. Fix it or remove it. Never retry it.

## The library and the apps

The library tests its components. An app tests its own screens and rules, and
doesn't test our components again. What the library can't see is tested in the
app that has it: the look of Clerk's forms is tested in Groundmount, which
signs people in ([ADR 0019](adr/0019-sign-in-with-clerk.md)).

## Before you open a pull request

1. Run the checks in a **fresh clone**, in the order CI runs them
   (`.github/workflows/ci.yml`). Your own folder has built files that CI
   doesn't, and they hide errors.
2. Read the list of tests you added. For each one, say what breaks for someone
   if it fails. Remove the ones you can't answer for.

## Why these rules exist

In December 2026 we planted about 1,500 small faults in the library, one at a
time, to see which tests noticed. The suite had nearly 2,700 tests and missed
more than half of the faults, while 264 stories could stop running as tests
without losing a single fault that was caught. The report is on
[rensaar/rensaar-ui#53](https://github.com/rensaar/rensaar-ui/issues/53), and
the decision is [ADR 0020](adr/0020-test-each-behaviour-once.md).
