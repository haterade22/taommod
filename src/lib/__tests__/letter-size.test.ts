import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The root size is 14px, so a rem size under 1.15 is smaller than 16px. Running text on these pages uses --letter-body;
// only the labels, buttons, links and table heads listed here may be smaller. A new entry needs a look on a phone.
const SMALL_ON_PURPOSE: Record<string, string[]> = {
  'src/components/CookieNotice.astro': ['.cookie-notice__title'],
  'src/pages/index.astro': ['.home-band-kicker', '.home-band-title', '.home-band-meta'],
  'src/pages/download.astro': [
    '.hero-kicker',
    '.warning-box h3',
    '.quiet-link',
    '.mini-button',
    '.stack-item h3',
    '.community-link-kicker',
    '.community-link-meta',
  ],
  'src/pages/news/index.astro': [
    '.systems-strip a',
    '.post-meta-line',
    '.share-status',
    '.latest-item strong',
    '.latest-item small',
  ],
  'src/pages/roadmap.astro': ['.step::before'],
  'src/pages/troops.astro': [
    '.page-breadcrumb',
    '.result-count',
    '.control-field span',
    '.control-field input, .control-field select',
    '.realm-tab',
    '.realm-tab small',
    '.section-count',
    '.troops-page .data-table th',
  ],
};

const read = (path: string) => readFileSync(new URL(`../../../${path}`, import.meta.url), 'utf8');

function smallSelectors(source: string): string[] {
  const rules = [...source.matchAll(/([^{};]+)\{([^{}]*)\}/g)];
  const small = rules.filter(([, , body]) => {
    const size = /font-size:\s*([\d.]+)(px|rem);/.exec(body);
    return size !== null && Number(size[1]) * (size[2] === 'rem' ? 14 : 1) < 16;
  });
  const names = small.map(([, selector]) =>
    selector
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim()
      .replace(/\s+/g, ' '),
  );
  return [...new Set(names)].sort();
}

describe('letter size', () => {
  it('keeps running text at 16px or more', () => {
    expect(read('src/styles/global.css')).toContain('--letter-body: max(16px, 1rem);');
  });

  it.each(Object.keys(SMALL_ON_PURPOSE))('%s has no new small text', (path) => {
    expect(smallSelectors(read(path))).toEqual([...SMALL_ON_PURPOSE[path]].sort());
  });
});
