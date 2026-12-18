---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

Design system 3.45: `OtherDefect` with `reason="loop-in-a-hole"` takes `limit` only when the API sends one. With it, it says the edge crosses itself with a loop over that limit; without it, it says the hole's edge encloses no area (`fix.other.loopInAHole.noArea`). The "or one of its rings has no area" clause is gone from `fix.other.loopInAHole`. (#86)
