import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const page = readFileSync('src/pages/coop-guide.astro', 'utf8');
const pdf = readFileSync('public/coop-guide/taom-coop-guide.pdf', 'latin1');

describe('co-op guide', () => {
  it('names one version of the tools and links their newest release', () => {
    const versions = new Set([...page.matchAll(/Tools[- ]v(\d+(?:\.\d+)+)/g)].map((match) => match[1]));
    expect(versions.size).toBe(1);
    expect(page).toContain('href="https://github.com/haterade22/TAOM-CoopTools-Releases/releases/latest"');
    expect(page).not.toContain('TAOM-CoopTools-Releases/releases/tag/');
  });

  it('has a PDF made from the same versions as the page', () => {
    const taom = page.match(/TAOM (\d+(?:\.\d+)+)/)?.[1];
    const tools = page.match(/Tools-v(\d+(?:\.\d+)+)\.zip/)?.[1];
    expect(pdf).toContain(`TAOM ${taom}, tools v${tools}`);
  });
});
