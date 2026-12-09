import { describe, expect, it } from 'vitest';

import { visibleBannedHits } from '../../../scripts/banned-words.mjs';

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

  it('ignores HTML comments', () => {
    expect(visibleBannedHits('<!-- supporter build --><p>ok</p>')).toEqual([]);
  });
});
