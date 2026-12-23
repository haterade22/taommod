import { describe, expect, it } from 'vitest';

import { jsonBannedHits, visibleBannedHits } from '../../../scripts/banned-words.mjs';

describe('visibleBannedHits', () => {
  it('finds the word in page text, in any case', () => {
    expect(visibleBannedHits('<p>A deep dive for our Supporters.</p>')).toEqual(['A deep dive for our Supporters.']);
  });

  it('finds the word in text a reader sees in attributes', () => {
    const page =
      '<img alt="supporter art"><a title="For supporters">x</a><meta name="description" content="supporter news">';
    expect(visibleBannedHits(page)).toHaveLength(3);
  });

  it('finds the word in an RSS description, escaped or in CDATA', () => {
    expect(visibleBannedHits('<description>reaches our supporters &amp; friends</description>')).toHaveLength(1);
    expect(visibleBannedHits('<description><![CDATA[<p>for supporters</p>]]></description>')).toHaveLength(1);
  });

  it('ignores scripts, styles, class names and data attributes that no reader sees', () => {
    const page =
      '<div class="supporter-badge" data-build="supporter"><script>show("supporter")</script>' +
      '<style>.x[data-build-only="supporter"]{}</style><p>Development Build</p></div>';
    expect(visibleBannedHits(page)).toEqual([]);
  });

  it('finds "paid members", because no text names readers by payment', () => {
    expect(visibleBannedHits('<p>For our Paid Members.</p>')).toEqual(['For our Paid Members.']);
    expect(visibleBannedHits('<p>One paid-member build.</p>')).toEqual(['One paid-member build.']);
    expect(visibleBannedHits('<p>The members of the team are not paid.</p>')).toEqual([]);
  });

  it('ignores HTML comments', () => {
    expect(visibleBannedHits('<!-- supporter build --><p>ok</p>')).toEqual([]);
  });
});

describe('jsonBannedHits', () => {
  it('finds the word in a nested string value, in any case', () => {
    const json = JSON.stringify({ meta: { bio: 'A note for our Supporters.' } });
    expect(jsonBannedHits(json)).toEqual(['A note for our Supporters.']);
  });

  it('ignores object keys that hold the word', () => {
    const json = JSON.stringify({ supporter: 'Development Build', nested: { supporters: 'patrons' } });
    expect(jsonBannedHits(json)).toEqual([]);
  });

  it('finds the word inside an array of strings', () => {
    const json = JSON.stringify({ ids: ['lord_1', 'lord_2'], bios: ['Normal bio.', 'Early supporter bio.'] });
    expect(jsonBannedHits(json)).toEqual(['Early supporter bio.']);
  });

  it('ignores numbers, booleans and null values', () => {
    const json = JSON.stringify({ count: 42, active: true, empty: null, items: [1, false, null, 'ok'] });
    expect(jsonBannedHits(json)).toEqual([]);
  });

  it('throws on invalid JSON', () => {
    expect(() => jsonBannedHits('{not valid json')).toThrow(SyntaxError);
  });
});
