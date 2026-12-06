import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  checkEssay,
  discordTeaser,
  nextEssay,
  parseFrontmatter,
  sortEssays,
  STATUS_LABELS,
  type EssayMeta,
} from '../systems';

const meta = (slug: string, order: number): EssayMeta => ({
  slug,
  title: `Title ${slug}`,
  order,
  track: 'Battle',
  status: 'development',
  teaser: 'One line.',
});

describe('parseFrontmatter', () => {
  it('reads plain and quoted values and returns the body', () => {
    const { data, body } = parseFrontmatter(
      "---\ntitle: 'How They Fight: Styles'\norder: 3\nheader: ./header.webp\n---\nText",
    );
    expect(data).toEqual({ title: 'How They Fight: Styles', order: '3', header: './header.webp' });
    expect(body).toBe('Text');
  });

  it('returns no data when there is no frontmatter', () => {
    expect(parseFrontmatter('# Just text').data).toEqual({});
  });
});

describe('sortEssays and nextEssay', () => {
  const list = [meta('b', 2), meta('a', 1), meta('c', 3)];

  it('sorts by order', () => {
    expect(sortEssays(list).map((e) => e.slug)).toEqual(['a', 'b', 'c']);
  });

  it('gives the next essay, and none after the last', () => {
    expect(nextEssay(list, 'a')?.slug).toBe('b');
    expect(nextEssay(list, 'c')).toBeUndefined();
  });
});

describe('discordTeaser', () => {
  it('links to the site with the discord source tag and adds no number of its own', () => {
    expect(discordTeaser(meta('fighting-styles', 1))).toBe(
      '**Title fighting-styles**\nDevelopment Build · Battle\nOne line.\nhttps://taommod.com/systems/fighting-styles/?from=discord',
    );
  });
});

describe('checkEssay', () => {
  const good =
    '---\ntitle: T\norder: 1\ntrack: Battle\nstatus: development\nteaser: A line.\nheader: ./h.webp\ndate: 2026-12-05\n---\nBody ![x](./a.webp)';
  const exists = (p: string) => ['h.webp', 'a.webp'].includes(p.replace(/^\.\//, ''));

  it('passes a complete essay', () => {
    expect(checkEssay(good, exists)).toEqual([]);
  });

  it('names each broken standard', () => {
    const bad = good
      .replace('status: development', 'status: maybe')
      .replace('Body', '# Title again\nA — dash')
      .replace('./a.webp', './missing.webp');
    expect(checkEssay(bad, exists)).toEqual([
      'status "maybe" is not one of ' + Object.keys(STATUS_LABELS).join(', '),
      'body has its own H1; the layout prints the title',
      'body has an em or en dash',
      'missing image ./missing.webp',
    ]);
  });

  it('checks the pictures of HTML blocks too', () => {
    const html = good.replace('Body', '<div class="shot"><img src="/images/systems/x/b.webp"><p>Cap</p></div>\nBody');
    expect(checkEssay(html, exists)).toEqual(['missing image /images/systems/x/b.webp']);
    expect(checkEssay(html, (p) => exists(p) || p === '/images/systems/x/b.webp')).toEqual([]);
  });

  it('fails an essay that still holds a placeholder', () => {
    const marked = good.replace(
      'Body',
      '[IMAGE 01: 01_stats_build.png]\nGet it from [PUT THE DOWNLOAD LINK HERE].\nBody',
    );
    expect(checkEssay(marked, exists)).toEqual([
      'placeholder left in the text: [IMAGE 01: 01_stats_build.png]',
      'placeholder left in the text: [PUT THE DOWNLOAD LINK HERE]',
    ]);
  });

  it('fails the old build name in any spelling', () => {
    const old = good.replace(
      'Body',
      "In the Supporters' build.\nIn the supporters build.\nFor supporter builds.\nIn the Supporters’ Build.\nBody",
    );
    expect(checkEssay(old, exists)).toEqual([
      "old build name: Supporters' build (write Development Build)",
      'old build name: supporters build (write Development Build)',
      'old build name: supporter builds (write Development Build)',
      'old build name: Supporters’ Build (write Development Build)',
    ]);
  });

  it('needs every required field', () => {
    expect(checkEssay('---\ntitle: T\n---\nx', exists)).toContain('missing field: header');
  });
});

describe('the real essays', () => {
  const root = new URL('../../content/systems/', import.meta.url);
  const slugs = existsSync(root) ? readdirSync(root) : [];

  it('has at least one essay', () => {
    expect(slugs.length).toBeGreaterThan(0);
  });

  it.each(slugs)('%s meets the standards', (slug) => {
    const dir = new URL(`${slug}/`, root);
    const text = readFileSync(new URL('index.md', dir), 'utf8');
    // An HTML block's picture is served from public/; a Markdown picture sits beside the essay.
    const exists = (p: string) =>
      existsSync(p.startsWith('/') ? new URL(`../../../public${p}`, import.meta.url) : new URL(p, dir));
    expect(checkEssay(text, exists)).toEqual([]);
  });
});
