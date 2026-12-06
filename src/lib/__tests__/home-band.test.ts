import { describe, expect, it } from 'vitest';
import features from '../../data/features.json';
import { formatBuildDate, selectHomeBand, type HomeEssayInput } from '../home-band';

const essays: HomeEssayInput[] = [
  {
    slug: 'troop-roles',
    title: 'Every Soldier Has a Purpose: Troop Roles, Weights and Functions',
    date: new Date('2026-12-06T00:00:00Z'),
    order: 2,
    status: 'development',
    track: 'Battle',
    built: new Date('2026-11-29T00:00:00Z'),
  },
  {
    slug: 'fighting-styles',
    title: 'How They Fight: Fighting Styles and Ways of War',
    date: new Date('2026-12-05T00:00:00Z'),
    order: 1,
    status: 'development',
    track: 'Battle',
    built: new Date('2026-12-05T00:00:00Z'),
  },
  {
    slug: 'road-2026-12',
    title: 'The Road Goes Ever On: December 2026',
    date: new Date('2026-12-06T00:00:00Z'),
    order: 16,
    status: 'development',
    track: 'Monthly',
  },
  {
    slug: 'gondor-arts',
    title: 'The Arts of Gondor',
    date: new Date('2026-12-07T00:00:00Z'),
    order: 9,
    status: 'design',
    track: 'Kingdoms',
  },
];

const publicBuild = { modVersion: 'v2.0.42', released: '2026-11-20' };

describe('selectHomeBand', () => {
  it('picks the newest built system, the newest newsletter and the Public Build', () => {
    const band = selectHomeBand({ essays, publicBuild });

    expect(band.system).toEqual({
      title: 'How They Fight: Fighting Styles and Ways of War',
      href: '/systems/fighting-styles/',
      statusLabel: 'Development Build',
    });
    expect(band.newsletter).toEqual({
      title: 'The Road Goes Ever On: December 2026',
      href: '/systems/road-2026-12/',
      dateLabel: 'December 6, 2026',
    });
    expect(band.publicBuild).toEqual({
      modVersion: 'v2.0.42',
      releasedLabel: '20 November 2026',
      href: '/mod-info/features/',
    });
  });

  it('never shows the same page twice: a newsletter is never the latest system', () => {
    const band = selectHomeBand({ essays, publicBuild });
    expect(band.system?.href).not.toBe(band.newsletter?.href);
  });

  it('ranks systems by the build date, not the essay date, and skips essays with no build date', () => {
    const band = selectHomeBand({
      essays: [
        ...essays,
        {
          slug: 'old-system-new-essay',
          title: 'Old System, New Essay',
          date: new Date('2026-12-09T00:00:00Z'),
          order: 3,
          status: 'public',
          track: 'Battle',
          built: new Date('2026-10-01T00:00:00Z'),
        },
      ],
      publicBuild,
    });
    expect(band.system?.href).toBe('/systems/fighting-styles/');
  });

  it('does not mutate inputs and reads the Public Build from features.json', () => {
    const copy = [...essays];
    const band = selectHomeBand({ essays: copy, publicBuild: features.builds.public });
    expect(copy.map((item) => item.slug)).toEqual(['troop-roles', 'fighting-styles', 'road-2026-12', 'gondor-arts']);
    expect(band.publicBuild.modVersion).toBe(features.builds.public.modVersion);
    expect(band.publicBuild.releasedLabel).toBe(formatBuildDate(features.builds.public.released));
  });

  it('returns null for system and newsletter when no essay qualifies', () => {
    const band = selectHomeBand({ essays: [essays[3]], publicBuild });
    expect(band.system).toBeNull();
    expect(band.newsletter).toBeNull();
    expect(band.publicBuild.modVersion).toBe('v2.0.42');
  });
});
