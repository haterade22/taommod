import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
// @ts-expect-error: a plain script, it has no types
import { changelogWith, launcherFrom } from '../../../scripts/launcher-release.mjs';

const hash = (digit: string) => digit.repeat(64);
const manifest = (platform: string, version: string, file: string, digit: string) => ({
  version,
  platform,
  files: [
    { path: file, size: 1, sha256: hash(digit) },
    { path: file.replace('Launcher', 'Launcher.Bootstrap'), size: 1, sha256: hash('9') },
  ],
});
const windows = manifest('windows', '2.2.26', 'LOTRAOM.Launcher.exe', 'a');
const linux = manifest('linux', '2.2.26', 'LOTRAOM.Launcher', 'b');

describe('launcher release', () => {
  it('takes the number, the address and the hash of the launcher itself from the two manifests', () => {
    expect(launcherFrom(windows, linux)).toEqual({
      version: '2.2.26',
      windows: {
        file: 'LOTRAOM.Launcher.exe',
        url: 'https://dl.taommod.com/launcher/windows/2.2.26/LOTRAOM.Launcher.exe',
        sha256: hash('a'),
      },
      linux: {
        file: 'LOTRAOM.Launcher',
        url: 'https://dl.taommod.com/launcher/linux/2.2.26/LOTRAOM.Launcher',
        sha256: hash('b'),
      },
    });
  });

  it('stops when Windows and Linux are not the same version, when a file is missing, or when a value is not what it says', () => {
    expect(() => launcherFrom(windows, { ...linux, version: '2.2.25' })).toThrow('2.2.25');
    expect(() => launcherFrom({ ...windows, files: [] }, linux)).toThrow('LOTRAOM.Launcher.exe');
    expect(() => launcherFrom({ ...windows, version: '2.2.26/../x' }, linux)).toThrow('version');
    expect(() => launcherFrom(manifest('windows', '2.2.26', 'LOTRAOM.Launcher.exe', 'g'), linux)).toThrow('SHA-256');
  });

  it('puts a changelog entry over the newest one, with the next small number', () => {
    const before = '# Changelog\n\nIntro.\n\n## [4.9.7] — 28 Dec 2026 — Older\n\n- Old.\n';

    const after = changelogWith(before, '2.2.26', new Date('2026-12-28T12:00:00Z'));

    expect(after).toContain('Intro.\n\n## [4.9.8] — 28 Dec 2026 — TAOM Launcher 2.2.26 on the Download page\n\n- ');
    expect(after.endsWith('\n\n## [4.9.7] — 28 Dec 2026 — Older\n\n- Old.\n')).toBe(true);
  });

  it('the Download page shows the values of launcher.json and holds none of its own', () => {
    const page = readFileSync(new URL('../../pages/download.astro', import.meta.url), 'utf8');

    expect(page).toContain("import launcher from '../data/launcher.json'");
    expect(page).not.toMatch(/dl\.taommod\.com\/launcher\/(windows|linux)\/\d/);
  });
});
