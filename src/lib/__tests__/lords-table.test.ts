import { describe, expect, it } from 'vitest';
import { formatMetaLabel } from '../lords-table';

describe('formatMetaLabel', () => {
  it('turns clan ids into labels', () => {
    expect(formatMetaLabel('clan_empire_west_2')).toBe('Empire West 2');
  });

  it('keeps names with accented letters as they are spelled', () => {
    expect(formatMetaLabel('Âbanissa')).toBe('Âbanissa');
    expect(formatMetaLabel('Angáladh')).toBe('Angáladh');
    expect(formatMetaLabel('Shaghâna')).toBe('Shaghâna');
    expect(formatMetaLabel('Dol Guldur')).toBe('Dol Guldur');
  });
});
