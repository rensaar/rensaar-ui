---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

`Spinner` follows design system 1.11: it is now Lucide's `loader-circle`, an open ring turning once every `duration-spinner`, in place of the turning registration mark. A new `variant="spokes"` shows Lucide's `loader` held still while a wave of light runs round its eight spokes. Props and the accessible label are unchanged. The theme's `rs-turn` keyframes now make a full turn, and a `spinner-wave` utility draws the spokes' wave; the tokens package records the design system import (no token changed).
