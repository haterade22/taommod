import { describe, expect, it } from 'vitest';

import { jsonBannedHits, visibleBannedHits } from '../../../scripts/banned-words.mjs';

describe('visibleBannedHits', () => {
  it('finds the word in page text, in any case', () => {
    expect(visibleBannedHits('<p>A deep dive for our Patrons.</p>')).toEqual(['A deep dive for our Patrons.']);
  });

  it('finds the word in text a reader sees in attributes', () => {
    const page = '<img alt="patron art"><a title="For patrons">x</a><meta name="description" content="patron news">';
    expect(visibleBannedHits(page)).toHaveLength(3);
  });

  it('finds the word in an RSS description, escaped or in CDATA', () => {
    expect(visibleBannedHits('<description>reaches our patrons &amp; friends</description>')).toHaveLength(1);
    expect(visibleBannedHits('<description><![CDATA[<p>for Patreons</p>]]></description>')).toHaveLength(1);
  });

  it('ignores scripts, styles, class names and data attributes that no reader sees', () => {
    const page =
      '<div class="patron-badge" data-build="patron"><script>show("patron")</script>' +
      '<style>.x[data-build-only="patron"]{}</style><p>Development Build</p></div>';
    expect(visibleBannedHits(page)).toEqual([]);
  });

  it('finds "paid members", because no text names readers by payment', () => {
    expect(visibleBannedHits('<p>For our Paid Members.</p>')).toEqual(['For our Paid Members.']);
    expect(visibleBannedHits('<p>One paid-member build.</p>')).toEqual(['One paid-member build.']);
    expect(visibleBannedHits('<p>The members of the team are not paid.</p>')).toEqual([]);
  });

  it('lets people be supporters and the page be Patreon, but names no build for supporters', () => {
    expect(visibleBannedHits('<p>For testers and supporters, on our Patreon page.</p>')).toEqual([]);
    expect(visibleBannedHits('<p>The Supporters’ Build.</p><p>One supporter build.</p>')).toHaveLength(2);
    for (const name of ["The supporter's build.", 'A supporters-only build.', 'One supporter-build.']) {
      expect(visibleBannedHits(`<p>${name}</p>`)).toHaveLength(1);
    }
  });

  it('ignores HTML comments', () => {
    expect(visibleBannedHits('<!-- supporter build --><p>ok</p>')).toEqual([]);
  });
});

describe('jsonBannedHits', () => {
  it('finds the word in a nested string value, in any case', () => {
    const json = JSON.stringify({ meta: { bio: 'A note for our Patrons.' } });
    expect(jsonBannedHits(json)).toEqual(['A note for our Patrons.']);
  });

  it('ignores object keys that hold the word', () => {
    const json = JSON.stringify({ patron: 'Development Build', nested: { patrons: 'supporters' } });
    expect(jsonBannedHits(json)).toEqual([]);
  });

  it('finds the word inside an array of strings', () => {
    const json = JSON.stringify({ ids: ['lord_1', 'lord_2'], bios: ['Normal bio.', 'Early patron bio.'] });
    expect(jsonBannedHits(json)).toEqual(['Early patron bio.']);
  });

  it('ignores numbers, booleans and null values', () => {
    const json = JSON.stringify({ count: 42, active: true, empty: null, items: [1, false, null, 'ok'] });
    expect(jsonBannedHits(json)).toEqual([]);
  });

  it('throws on invalid JSON', () => {
    expect(() => jsonBannedHits('{not valid json')).toThrow(SyntaxError);
  });
});
