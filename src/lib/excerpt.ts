/**
 * Shortens a news excerpt at the end of a whole sentence when one fits, or at a word boundary with an ellipsis.
 * Avoids splitting on dots inside version numbers such as 1.5.7 or v2.0.43.
 */
export function truncateExcerpt(value: string, maxLength: number): string {
  const clean = value.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) return clean;

  const sentences = clean.match(/\S.*?[.!?]+(?=\s|$)/g) ?? [];
  let kept = '';
  for (const sentence of sentences) {
    const next = (kept + sentence).trim();
    if (next.length > maxLength) break;
    kept = `${next} `;
  }
  kept = kept.trim();
  if (kept.length >= maxLength / 2) return kept;

  const cut = clean.slice(0, maxLength - 1);
  const space = cut.lastIndexOf(' ');
  const base = (space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:–—-]+$/, '');
  return `${base}…`;
}
