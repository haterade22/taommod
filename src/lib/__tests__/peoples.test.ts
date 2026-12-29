import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PEOPLES, peoplePicture } from '../../data/peoples';

const inPublic = (sitePath: string) => path.join(process.cwd(), 'public', sitePath);

describe('Peoples of Middle-earth (gallery)', () => {
  it('shows nine peoples, each once', () => {
    expect(PEOPLES).toHaveLength(9);
    expect(new Set(PEOPLES.map((people) => people.picture)).size).toBe(9);
  });

  it.each(PEOPLES.map((people) => [people.name, people] as const))(
    '%s has both sizes, each under 300 KB',
    (_, people) => {
      for (const file of [peoplePicture(people), peoplePicture(people, 960)]) {
        expect(fs.statSync(inPublic(file)).size).toBeLessThan(300_000);
      }
    },
  );

  it('describes each picture in its own words', () => {
    for (const { alt } of PEOPLES) expect(alt.length).toBeGreaterThan(40);
    expect(new Set(PEOPLES.map((people) => people.alt)).size).toBe(9);
  });

  it('gives the Gondor, Rohan and Lothlórien pages their soldiers and a link preview', () => {
    const page = fs.readFileSync(path.join(process.cwd(), 'src/pages/factions/[id].astro'), 'utf8');
    for (const [key, picture] of [
      ['gondor', 'gondor'],
      ['vlandia', 'rohan'],
      ['lothlorien', 'lothlorien'],
    ]) {
      expect(page).toContain(`${key}: '/images/peoples/${picture}.webp'`);
      expect(fs.existsSync(inPublic(`/images/og/${picture}.jpg`))).toBe(true);
    }
  });
});
