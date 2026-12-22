# FileUpload

Upload site boundaries, drawings and documents by click or drag.

**"or drag and drop"** (`.rw-dropzone-drag`) shows only where there is a mouse or a trackpad (`any-pointer: fine`). On a device with only touch, nothing can be dragged onto the zone, so the words are hidden and only "Upload a file" shows. A laptop with a touch screen keeps them.

## States
- **Rest:** dashed `color-border-control` edge, `color-bg-subtle` fill.
- **`.is-over`:** a file of an accepted type is dragged over it. Solid `color-brand` edge, `color-brand-subtle` fill, a brand icon and "Drop to upload".
- **`.is-invalid`:** a file of another type is dragged over it. Solid `color-danger` edge, `color-danger-subtle` fill, a danger `file-x` icon and the accepted types ("KML or KMZ only"). Dropping it there does nothing: the zone goes back to rest and the danger alert below says why.
- **Rejected:** after a drop or a choice the consumer refuses (too large, unreadable, nothing in it), the zone is back at rest and a `.rw-alert--danger` (`role="alert"`) sits under it, a `space-3` gap below. Its title says what happened and its body what to do. The alert goes when the next file is chosen.

## The consumer provides
Accepted types and size limit in the help line, the upload itself, progress, and errors ("This file is over 25 MB."). While a file is dragged over it, the zone gets `.is-over`: a solid `color-brand` edge, `color-brand-subtle` fill, a brand icon and "Drop to upload". Each file becomes a `.rw-file` row with progress, then a name, size and remove button.
