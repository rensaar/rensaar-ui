# SiteImportSizes

SiteImportPage at tablet (768 px) and phone (360 px) widths: the same page and markup, in narrower frames.

## Rules
- Tablet: the side panel shows either the shapes or the selected shape's details. The map keeps the rest.
- Phone: map above, a sheet below with Shapes and Details tabs at half height. The legend folds into a button, and the attribution runs full width in two lines.
- Touch targets in the list grow to `target-touch` under `pointer: coarse`, as in LayerPanel.

Use it as the reference for spacing and composition when building a new screen; every class here is documented on its component card.
