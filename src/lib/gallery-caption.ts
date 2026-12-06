/** Extracts subject and optional artist from a gallery filename like "Anfalas Armours by Keyforce.png". */
export function parseGalleryCaption(filename: string): { subject: string; artist: string | null } {
  const stem = filename.replace(/\.[^.]+$/, '').trim();
  const match = stem.match(/^(.*)\s+by\s+(.+)$/i);
  if (match && match[1].trim() && match[2].trim()) {
    return { subject: match[1].trim(), artist: match[2].trim() };
  }
  return { subject: stem, artist: null };
}
