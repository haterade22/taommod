import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readPage = (name: string) => readFileSync('src/pages/' + name + '.astro', 'utf8');

describe('public installation guide', () => {
  it('is reachable from the download page', () => {
    expect(readPage('download')).toContain('href="/install/"');
  });

  it('shows none of the five install videos made for an older game version', () => {
    const old = /tFoxtnFctds|8ab2bjnhOGk|cu7K5skn2Fo|pMM9Hr0OFFk|E613WjjwD0Q/;
    for (const name of ['download', 'install', 'community', 'coop-guide'])
      expect(readPage(name), name).not.toMatch(old);
  });

  it('walks a first-time player through setup before optional co-op', () => {
    const page = readPage('install');
    const steps = [...page.matchAll(/<section id="([^"]+)"/g)].map((match) => match[1]);
    expect(steps).toEqual(['requirements', 'launcher', 'install', 'files', 'blocked', 'mods', 'first-start', 'coop']);
    for (const label of [
      '1.5.8',
      'Check for Updates',
      'Download Update',
      'Up to Date',
      'Unblock Files',
      'Smart App Control',
      'Load Order Guide',
      'Fix Terrain Quality',
      'Install or repair TAOM',
      'Verify &amp; Resync Files',
    ])
      expect(page).toContain(label);
  });

  it('has the old folders deleted before the new ones of a zip go in', () => {
    const way = readPage('download').split('id="other-ways"')[1].split('</article>')[0];
    const [old, fresh] = [way.indexOf('and delete the old'), way.indexOf('Move all nine folders')];
    expect(old).toBeGreaterThan(0);
    expect(fresh).toBeGreaterThan(old);
    for (const folder of ['TAOM', 'TAOM.Dependencies', 'TAOM_Map', 'LOTRLOME_Armory', 'DualWield'])
      expect(way.slice(old, fresh)).toContain('<code>' + folder + '</code>');
    expect(way.slice(old, fresh)).toContain('Your saves are in your Documents folder. They stay.');
  });

  it('names the Public Build of the feature list on every page that names one', () => {
    const { modVersion, game } = JSON.parse(readFileSync('src/data/features.json', 'utf8')).builds.public;
    for (const name of ['download', 'troubleshooting']) {
      const named = [...readPage(name).matchAll(/Public Build(?: is|,) (v[\d.]*\d)/g)].map((match) => match[1]);
      expect(named.length, name).toBeGreaterThan(0);
      expect(new Set(named), name).toEqual(new Set([modVersion]));
    }
    expect(readPage('download')).toContain('https://dl.taommod.com/zips/TAOM-Public-' + modVersion.slice(1) + '.zip');
    const newest = game.match(/\d+\.\d+\.\d+/)[0];
    expect(readPage('download')).toContain('Download and install TAOM for Bannerlord ' + newest + '</h1>');
    expect(readPage('install')).toContain('Bannerlord ' + newest + '</p>');
  });

  it('asks only a new player for a new campaign, for an update keeps the old one', () => {
    const lines = readPage('download').match(/^.*new campaign.*$/gm) ?? [];
    expect(lines).toEqual(["  'If this is your first time with TAOM, you started a new campaign.',"]);
  });

  it('keeps public links local and release-specific downloads on their source pages', () => {
    const page = readPage('install');
    expect(page).toContain('href="/download/#download-options"');
    expect(page).toContain('href="/coop-guide/"');
    expect(page).not.toMatch(/https?:|\.exe\b|\.zip\b|\?token|\b2\.0\.\d+|run anyway/i);
    for (const [, href] of page.matchAll(/href="([^"]+)"/g)) {
      const [path, id] = href.split('#');
      const target = path ? path.slice(1, -1) : 'install';
      expect(existsSync('src/pages/' + target + '.astro'), href).toBe(true);
      if (id) expect(readPage(target), href).toContain('id="' + id + '"');
    }
  });
});
