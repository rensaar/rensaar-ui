---
"@rensaar/ui": patch
---

`Combobox`: typing highlights the first match that can be chosen, so Enter
chooses it. The arrow keys move from there: in a test that types, presses Down
and then Enter, Down now moves to the second match. With nothing highlighted,
Enter leaves the list open. Leaving the field still puts the chosen name back.
