import { describe, expect, it } from 'vitest';
import { parseCareers } from '../parse-careers';
import type { Build } from '../parse-special-resources';

const BUILDS: Build[] = ['supporter', 'public'];

describe('parseCareers', () => {
  for (const build of BUILDS) {
    describe(`${build} build`, () => {
      const data = build === 'supporter' ? parseCareers() : parseCareers(build);

      it('reads all 91 careers with retrain prices', () => {
        expect(data.careers).toHaveLength(91);
        expect(data.retrainGoldBase).toBe(1000);
        expect(data.retrainGoldPerLevel).toBe(250);
      });

      it('gives every career clean English fields, cultures, and tier unlock levels', () => {
        for (const career of data.careers) {
          expect(career.name.length).toBeGreaterThan(0);
          expect(career.ranks).toHaveLength(3);
          for (const rank of career.ranks) {
            expect(rank.length).toBeGreaterThan(0);
            expect(rank).not.toMatch(/\{=/);
          }
          expect(career.description.length).toBeGreaterThan(0);
          expect(career.rootText.length).toBeGreaterThan(0);
          expect(career.ability.name.length).toBeGreaterThan(0);
          expect(career.cultures.length).toBeGreaterThanOrEqual(1);
          expect(career.tiers.map((t) => t.unlockLevel)).toEqual([1, 10, 20]);

          const texts = [
            career.name,
            career.description,
            career.rootText,
            career.ability.name,
            career.ability.tooltip,
            ...career.tiers.flatMap((t) => t.groups.flatMap((g) => [g.name, ...g.choices.map((c) => c.description)])),
          ];
          for (const text of texts) {
            expect(text).not.toMatch(/\{=/);
          }

          for (const culture of career.cultures) {
            expect(culture).not.toMatch(/\{=/);
            expect(culture).not.toMatch(/_/);
          }
        }
      });

      it('parses Captain of Osgiliath as a fork career of the build’s own tree version', () => {
        const captain = data.careers.find((c) => c.name === 'Captain of Osgiliath');
        expect(captain).toBeDefined();
        expect(captain!.treeVersion).toBe(build === 'supporter' ? 3 : 2);
        expect(captain!.pointLevels).toEqual([1, 5, 10, 15, 20, 25]);
        const groups = captain!.tiers.flatMap((t) => t.groups);
        expect(groups).toHaveLength(6);
        for (const group of groups) {
          expect(group.maxPicks).toBe(1);
        }
        expect(captain!.rootText).toBe('+5% melee damage.');
      });

      it('parses Warden of Fornost with six groups of five choices and one keystone each', () => {
        const warden = data.careers.find((c) => c.name === 'Warden of Fornost');
        expect(warden).toBeDefined();
        const groups = warden!.tiers.flatMap((t) => t.groups);
        expect(groups).toHaveLength(6);
        for (const group of groups) {
          expect(group.choices).toHaveLength(5);
          expect(group.choices.filter((c) => c.type === 'Keystone')).toHaveLength(1);
        }
      });
    });
  }
});
