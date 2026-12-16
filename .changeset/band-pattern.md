---
"@rensaar/ui": minor
---

`CtaBand` and `StatsBand` take `pattern`: `"none"`, `"grid"` or `"dots"`, a
faint pattern behind the content, faded from the top centre. The type is
`BandPattern`. Give at most one band on a page a pattern.

**The default is now `"none"`.** `CtaBand` drew a grid before, strong in light
and almost invisible in dark. An app that wants it back sets `pattern="grid"`,
which now looks the same in both themes.

The glow on a dark band (`CtaBand`, `StatsBand`, a `Section` with
`tone="inverse"`) and behind the sign-in panel (`AuthShell`) uses the colours
for a dark band, so it is the same in both themes.
