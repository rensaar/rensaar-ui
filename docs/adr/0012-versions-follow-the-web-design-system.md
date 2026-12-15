# 0012. Version 2 is the Web Design System, released in one step

- Status: accepted
- Date: 2026-12-15
- Amends: [0007](0007-packaging-and-release.md)

## Context

The major version followed the print design system. The plan for version 2
was pre-releases on a `next` tag, with deprecated aliases for renamed
components. Only two apps use the library. Neither is in production, and the
same people maintain them.

## Decision

- The major version follows this library's move to the **Web** Design System;
  `2.x.y` is the first. The design system has its own numbers, such as 3.11, and
  `designSystem.version` in `@rensaar/tokens` says which one a release has.
- Version 2.0.0 ships once, from `main`, with no pre-releases.
- Renamed and removed components get no aliases.
  [`MIGRATING-2.0.md`](../MIGRATING-2.0.md) says what to change.
- No further version 1 releases are planned.

## Consequences

- Both apps upgrade in one pull request each, after 2.0.0 is published.
- This is right only while nothing in production depends on the library. The
  next major version should reconsider pre-releases and aliases.
