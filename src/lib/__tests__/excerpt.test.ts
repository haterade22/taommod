import { describe, expect, it } from 'vitest';
import { truncateExcerpt } from '../excerpt';

describe('truncateExcerpt', () => {
  it('returns short text unchanged apart from collapsed whitespace', () => {
    expect(truncateExcerpt('  A short\n\tpost excerpt.  ', 180)).toBe('A short post excerpt.');
  });

  it('cuts at the end of the last whole sentence that fits', () => {
    const text =
      'Gondor holds the line along the Anduin with disciplined infantry and spears. Every troop now carries a battlefield role and weight class. This third sentence pushes the excerpt past the limit.';
    const out = truncateExcerpt(text, 150);
    expect(out.length).toBeLessThanOrEqual(150);
    expect(out).toBe(
      'Gondor holds the line along the Anduin with disciplined infantry and spears. Every troop now carries a battlefield role and weight class.',
    );
  });

  it('does not split sentences at dots inside version numbers', () => {
    const text =
      'TAOM v2.0.43 brings troop roles and status effects to Bannerlord 1.5.7 in the Development Build. A very long second sentence follows here so it cannot fit inside the excerpt limit at all.';
    const out = truncateExcerpt(text, 120);
    expect(out).toBe(
      'TAOM v2.0.43 brings troop roles and status effects to Bannerlord 1.5.7 in the Development Build.',
    );
  });

  it('cuts at a word boundary and adds an ellipsis when no sentence end fits', () => {
    const text =
      'A single long sentence without any earlier stop that keeps describing shields, spears, banners, formations, and cavalry charges across the Pelennor Fields';
    const out = truncateExcerpt(text, 60);
    expect(out.length).toBeLessThanOrEqual(60);
    expect(out.endsWith('…')).toBe(true);
    expect(out).toBe('A single long sentence without any earlier stop that keeps…');
  });

  it('falls back to a word cut with an ellipsis when only a tiny sentence fits', () => {
    const text =
      'Hi. This second sentence is much longer and carries all the real details about how the update changes battles across Middle-earth for every faction.';
    const out = truncateExcerpt(text, 80);
    expect(out.length).toBeLessThanOrEqual(80);
    expect(out.endsWith('…')).toBe(true);
    expect(out).not.toBe('Hi.');
  });
});
