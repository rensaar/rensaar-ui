/**
 * The initials an avatar shows for a name: the first letters of its first
 * and last words, or of its only word; empty when the name has none.
 * Letters are whole graphemes, so a Devanagari conjunct or an accented
 * letter is never split.
 */
export function initials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/u).filter(Boolean);
  if (words.length === 0) return "";
  const first = firstGrapheme(words[0] ?? "");
  if (words.length === 1) return first.toLocaleUpperCase();
  const last = firstGrapheme(words.at(-1) ?? "");
  return (first + last).toLocaleUpperCase();
}

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

function firstGrapheme(word: string): string {
  for (const { segment } of segmenter.segment(word)) return segment;
  return "";
}
