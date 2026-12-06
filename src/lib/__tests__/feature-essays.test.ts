import { describe, expect, it } from 'vitest';
import { essayLinkForCard } from '../feature-essays';

const ALL_SLUGS = new Set([
  'fighting-styles',
  'troop-roles',
  'status-effects',
  'the-board-is-set',
  'crash-reports',
  'co-op-tools',
  'updater',
]);

describe('essayLinkForCard', () => {
  it.each([
    ['Fighting Styles', '/systems/fighting-styles/'],
    ['Culture Battle Styles', '/systems/fighting-styles/'],
    ['Troop Roles', '/systems/troop-roles/'],
    ['Status Effects', '/systems/status-effects/'],
    ['The Board Is Set', '/systems/the-board-is-set/'],
    ['Hex Battles', '/systems/the-board-is-set/'],
    ['Crash Reports', '/systems/crash-reports/'],
    ['Co-op', '/systems/co-op-tools/'],
    ['TAOM Launcher', '/systems/updater/'],
  ])('links %s to %s when the essay is published', (title, href) => {
    expect(essayLinkForCard(title, ALL_SLUGS)).toEqual({ href, label: 'Read the system essay' });
  });

  it('returns undefined when no topic matches or the essay is not published yet', () => {
    expect(essayLinkForCard('Smithing', ALL_SLUGS)).toBeUndefined();
    expect(essayLinkForCard('Co-op', new Set(['updater']))).toBeUndefined();
  });
});
