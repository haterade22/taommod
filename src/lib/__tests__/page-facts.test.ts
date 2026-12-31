import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../../', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const essays = readdirSync(new URL('content/systems/', root)).map((slug) => `content/systems/${slug}/index.md`);

describe('facts that a page must not get wrong', () => {
  // A page stands open from its merge on, so a later date is wrong. One day more: the build runs in UTC.
  it.each(essays)('%s has no date in the future', (path) => {
    const date = read(path).match(/^date: (\d{4}-\d{2}-\d{2})/m)?.[1];
    expect(date).toBeDefined();
    expect(Date.parse(`${date}T00:00:00Z`)).toBeLessThan(Date.now() + 86_400_000);
  });

  it('the community page says supporters, not donors', () => {
    expect(read('pages/community.astro')).not.toMatch(/donors/i);
  });

  it('the install page names the Bannerlord version that co-op needs', () => {
    expect(read('pages/install.astro')).toContain('Co-op needs Bannerlord 1.5.7');
  });
});
