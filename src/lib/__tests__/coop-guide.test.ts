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

  // Tools v1.2.39: Save settings answers "server-config.json was not found" until the first Start server has made that file.
  it('sends nobody to Save settings before the first Start server', () => {
    const steps = [...page.matchAll(/<div class="num">(\d+)<\/div><div class="txt">([\s\S]*?)<\/div>/g)];
    const text = (step: number) => steps.find((match) => Number(match[1]) === step)?.[2].replace(/\s+/g, ' ') ?? '';
    expect(text(15)).toContain('click Start server');
    expect(text(13)).toContain('Do not click Save settings yet');
    for (const step of [14, 15, 16]) expect(text(step)).not.toContain('Save settings');
    expect(page).not.toContain('up to an hour');
  });
});
