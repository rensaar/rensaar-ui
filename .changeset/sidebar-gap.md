---
"@rensaar/ui": patch
---

The links in a `SidebarGroup` sit `space-1` (4px) apart, not 1px (design system
3.29), so the current link's ring and, in dark, its shadow never merge with a
hovered neighbour.
