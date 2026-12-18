---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

Design system 3.46: `ImportSummary` shows the `removed` notice, the plots and obstacles of the current site that confirming removes (#89). `NoticeKind` gains `"removed"`, which comes first in Good to know. Its line is plain text with Show on the map below it, which calls the new `onShowRemoved`. When the count is above 0, the Confirm alert adds `confirm.removed` as a sentence of its own after the "left out" one. `SITE_WORDS` gains `summary.notice.removed`, `summary.notice.removed.action` and `confirm.removed`.
