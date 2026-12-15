/** The five avatar tints, each with the text colour that reads on it. */
const TINTS = [
  "bg-avatar-1 text-avatar-1-text",
  "bg-avatar-2 text-avatar-2-text",
  "bg-avatar-3 text-avatar-3-text",
  "bg-avatar-4 text-avatar-4-text",
  "bg-avatar-5 text-avatar-5-text",
] as const;

/** The same tint for the same person everywhere, from their ID or name. */
export function avatarTint(key: string): string {
  let hash = 0;
  for (const c of key) hash = (hash * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return TINTS[hash % TINTS.length] ?? TINTS[0];
}
