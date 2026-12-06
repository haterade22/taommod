import { describe, expect, it } from 'vitest';
import { parseGalleryCaption } from '../gallery-caption';

describe('parseGalleryCaption', () => {
  it('splits subject and artist from the filename', () => {
    expect(parseGalleryCaption('Anfalas Armours by Keyforce.png')).toEqual({
      subject: 'Anfalas Armours',
      artist: 'Keyforce',
    });
    expect(parseGalleryCaption("Helm's Deep by Belda & ComprehendNubnes.png")).toEqual({
      subject: "Helm's Deep",
      artist: 'Belda & ComprehendNubnes',
    });
  });

  it('keeps the full stem as subject when there is no artist', () => {
    expect(parseGalleryCaption('Minas Tirith.webp')).toEqual({ subject: 'Minas Tirith', artist: null });
  });
});
