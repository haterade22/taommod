import { describe, expect, it } from 'vitest';
import { buildSystemsRss } from '../rss';

describe('buildSystemsRss', () => {
  it('builds a valid RSS 2.0 feed sorted newest first and escapes XML characters', () => {
    const xml = buildSystemsRss(
      [
        {
          slug: 'older',
          title: 'Older & <Escaped>',
          date: new Date('2026-12-05T00:00:00Z'),
          teaser: 'Teaser with "quotes" & <tags>.',
          track: 'Tools',
          order: 12,
        },
        {
          slug: 'newer',
          title: 'Newer Essay',
          date: new Date('2026-12-06T00:00:00Z'),
          teaser: 'Fresh teaser.',
          track: 'Battle',
          order: 2,
        },
      ],
      'https://taommod.com',
    );
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<title>Older &amp; &lt;Escaped&gt;</title>');
    expect(xml).toContain('<description>Teaser with &quot;quotes&quot; &amp; &lt;tags&gt;.</description>');
    expect(xml).toContain('<link>https://taommod.com/systems/newer/</link>');
    expect(xml.indexOf('Newer Essay')).toBeLessThan(xml.indexOf('Older &amp;'));
  });
});
