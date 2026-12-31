import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('a save made without TAOM', () => {
  const page = readFileSync('src/pages/troubleshooting.astro', 'utf8').replace(/\s+/g, ' ');
  const section = page.split('id="other-save"')[1]?.split('</section>')[0] ?? '';

  it('says that TAOM opens only its own saves and that the file is not broken', () => {
    expect(section).toContain('TAOM opens only campaigns that were started with TAOM');
    expect(section).toContain('Your save is not broken');
  });

  it('leads to the steps for playing without TAOM', () => {
    expect(section).toContain('href="/mod-info/other-mods/#without-taom"');
    expect(readFileSync('src/pages/mod-info/other-mods.astro', 'utf8')).toContain('id="without-taom"');
  });
});
