import { describe, expect, it } from 'vitest';
import { NAME_OVERRIDES, parseSpecialResources } from '../parse-special-resources';
import { parseTroops } from '../parse-troops';

describe('parseSpecialResources', () => {
  const data = parseSpecialResources();

  it('reads every resource with the realms that share it', () => {
    expect(data.resources.length).toBeGreaterThanOrEqual(11);
    const spoils = data.resources.find((r) => r.id === 'war_spoils');
    expect(spoils?.name).toBe('War Spoils');
    expect(spoils?.realms).toEqual(expect.arrayContaining(['Mordor', 'Isengard', 'Gundabad', 'Dol Guldur']));
  });

  it('gives every costed troop a readable name and a known resource', () => {
    const ids = new Set(data.resources.map((r) => r.id));
    const all = data.troopsByResource.flatMap((g) => g.troops);
    expect(all.length).toBeGreaterThan(50);
    for (const t of all) {
      expect(ids.has(t.resourceId)).toBe(true);
      expect(t.name).not.toMatch(/_/);
    }
  });

  it('names the emissary towns', () => {
    expect(data.emissaryTowns.map((t) => t.name)).toContain('Minas Tirith');
  });

  it('reads the public build from its own folder', () => {
    const pub = parseSpecialResources('public');
    expect(pub.resources.length).toBeGreaterThanOrEqual(11);
    expect(pub.troopsByResource.flatMap((g) => g.troops).length).toBeGreaterThan(50);
    expect(pub.emissaryTowns.length).toBeGreaterThan(0);
  });

  it('shows no raw troop id and no sorting letter before a realm', () => {
    const known = new Set(parseTroops().map((t) => t.id));
    for (const build of ['public', 'supporter'] as const) {
      const all = parseSpecialResources(build).troopsByResource.flatMap((g) => g.troops);
      const guessed = all.filter((t) => !known.has(t.id) && !(t.id in NAME_OVERRIDES));
      expect(guessed.map((t) => t.id)).toEqual([]);
      expect(all.filter((t) => ['AMordor', 'ARhûn', 'Aharad'].includes(t.realm ?? '')).map((t) => t.id)).toEqual([]);
      expect(all.filter((t) => !t.realm).map((t) => t.id)).toEqual([]);
    }
  });
});
