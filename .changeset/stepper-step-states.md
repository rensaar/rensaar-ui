---
"@rensaar/ui": minor
---

`Stepper`: a step takes a `state` from the app, `done`, `current`, `open` or `locked` (#109). Done and open steps can be chosen, and a done step keeps its check wherever the current step is, so going back no longer makes later steps look unfinished. `current` is optional when a step has the state `current`. Without states nothing changes.
