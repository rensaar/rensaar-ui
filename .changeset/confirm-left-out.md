---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

Design system 3.47: `ConfirmImportDialog` asks to confirm an import once nothing stops it (#92). Its body, each a sentence of its own: `confirmImport.body`; `confirm.leftOut` when shapes not marked are left out; `confirm.removed` when plots or obstacles are removed; then `confirmImport.revisionNote`, smaller. A count of 0 leaves its sentence out. It takes the same `readiness` as `ImportSummary`. `SITE_WORDS` gains `confirm.leftOut`.
