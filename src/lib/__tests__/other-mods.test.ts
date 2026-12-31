import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import data from '../../data/other-mods.json';

const read = (path: string) => readFileSync(path, 'utf8');

describe('other mods page', () => {
  it('gives every mod one row, a known state and a source', () => {
    const names = data.mods.map((mod) => mod.name);
    expect(names.length).toBeGreaterThanOrEqual(20);
    expect(new Set(names).size).toBe(names.length);
    for (const mod of data.mods) {
      expect(Object.keys(data.statuses), mod.name).toContain(mod.status);
      expect(mod.source.length, mod.name).toBeGreaterThan(0);
      for (const source of mod.source) expect(['team', 'players', 'patch'], mod.name).toContain(source);
      if (mod.status !== 'unknown') expect(mod.note, mod.name).not.toBe('');
      if (mod.status === 'patch') expect(mod.source, mod.name).toContain('patch');
    }
  });

  it('names no player and claims no test of ours', () => {
    const text = JSON.stringify(data) + read('src/pages/mod-info/other-mods.astro');
    expect(text).not.toMatch(/<@|#\d{4}\b|we tested|tested by us|TAOM has tested/i);
    expect(text).toContain('We do not test other mods.');
  });

  it('says why the recruits of a troop mod do not turn up', () => {
    const page = read('src/pages/mod-info/other-mods.astro').replace(/\s+/g, ' ');
    expect(page).toContain('TAOM gives almost every town, castle and village its own list of recruits');
  });

  it('says how to play other mods without TAOM', () => {
    const page = read('src/pages/mod-info/other-mods.astro').replace(/\s+/g, ' ');
    const section = page.split('id="without-taom"')[1]?.split('</section>')[0] ?? '';
    for (const id of ['TAOM', 'TAOM_Map', 'LOTRLOME_Armory', 'DualWield']) {
      expect(section, id).toContain(`<code>${id}</code>`);
    }
    expect(section).toContain('Leave TAOM.Dependencies and its four entries ticked');
    expect(section).toContain('reinstall TAOM before you play it again');
  });

  it('knows both names of the four library entries wherever a page quotes one', () => {
    // Public Build v2.0.42.5 and Tester Builds from v2.0.45 name them differently.
    for (const path of ['src/data/other-mods.json', 'src/pages/install.astro', 'src/pages/download.astro']) {
      const text = read(path).replace(/\s+/g, ' ');
      expect(text, path).toContain('provided by TAOM.Dependencies');
      expect(text, path).toContain('provided by a Dependencies module');
    }
  });

  it('is linked from Mod Info and the Download page, and its own links exist', () => {
    for (const page of ['mod-info/index', 'download']) {
      expect(read(`src/pages/${page}.astro`), page).toContain('/mod-info/other-mods/');
    }
    const links = [...read('src/pages/mod-info/other-mods.astro').matchAll(/href="\/([^"#]+)\/(?:#[^"]*)?"/g)];
    expect(links.length).toBeGreaterThan(0);
    for (const [, href] of links) expect(existsSync(`src/pages/${href}.astro`), href).toBe(true);
  });
});
