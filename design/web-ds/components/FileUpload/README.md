# FileUpload

Upload site boundaries, drawings and documents by click or drag.

## The consumer provides
Accepted types and size limit in the help line, the upload itself, progress, and errors ("This file is over 25 MB."). While a file is dragged over it, the zone gets `.is-over`: a solid `color-brand` edge, `color-brand-subtle` fill, a brand icon and "Drop to upload". A file of the wrong type shows the same state in danger colours with "DXF, KML or KMZ only". Each file becomes a `.rw-file` row with progress, then a name, size and remove button.
