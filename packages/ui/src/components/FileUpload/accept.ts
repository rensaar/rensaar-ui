/** The types a browser names the same way everywhere, with their extensions. */
const KNOWN: Record<string, readonly string[]> = {
  "application/pdf": [".pdf"],
  "image/gif": [".gif"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "video/mp4": [".mp4"],
  "video/quicktime": [".mov"],
};

const entries = (accept: string | undefined): string[] =>
  (accept ?? "")
    .toLowerCase()
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const matchesType = (type: string, entry: string): boolean =>
  entry === type ||
  (entry.endsWith("/*") && type.startsWith(entry.slice(0, -1)));

/** Whether a file is one `accept` allows, by its name or its type. */
export function matchesAccept(
  file: { name: string; type: string },
  accept: string | undefined,
): boolean {
  const allowed = entries(accept);
  const name = file.name.toLowerCase();
  return (
    allowed.length === 0 ||
    allowed.some((entry) =>
      entry.startsWith(".")
        ? name.endsWith(entry)
        : matchesType(file.type.toLowerCase(), entry),
    )
  );
}

/**
 * Whether a file still being dragged is certainly the wrong one. The browser
 * hides its name until it is dropped, so this says yes only for types it
 * always names; a .kml or .dxf may have none.
 */
export function surelyRefused(
  items: DataTransferItemList,
  accept: string | undefined,
): boolean {
  const allowed = entries(accept);
  const files = Array.from(items).filter((item) => item.kind === "file");
  return (
    allowed.length > 0 &&
    files.length > 0 &&
    files.every(({ type }) => {
      const extensions = KNOWN[type.toLowerCase()];
      return (
        extensions !== undefined &&
        !allowed.some(
          (entry) => extensions.includes(entry) || matchesType(type, entry),
        )
      );
    })
  );
}

/** `accept` as people say it: ".dxf,.kml,.kmz" is "DXF, KML or KMZ". */
export function acceptedTypes(accept: string | undefined): string {
  const names = entries(accept).map((entry) => {
    if (entry.startsWith(".")) return entry.slice(1).toUpperCase();
    const [kind = "", subtype = ""] = entry.split("/");
    return subtype === "*"
      ? `${kind.charAt(0).toUpperCase()}${kind.slice(1)}s`
      : subtype.toUpperCase();
  });
  const last = names.pop() ?? "";
  return names.length > 0 ? `${names.join(", ")} or ${last}` : last;
}
