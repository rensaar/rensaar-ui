---
"@rensaar/ui": minor
---

`MultiSelect` can do three more things, each off by default:

- `creatable` adds a value that isn't in the list.
- `max` limits how many can be chosen. The label counts them, and the list says
  what to do at the limit.
- `loadOptions` searches a server, and shows that it is searching, that it failed,
  or that nothing matches. `emptyText` can now be a function of what was typed.
