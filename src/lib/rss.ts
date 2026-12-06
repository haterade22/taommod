export interface RssEssayItem {
  slug: string;
  title: string;
  date: Date;
  teaser: string;
  track?: string;
  order: number;
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export function buildSystemsRss(items: readonly RssEssayItem[], site: string): string {
  const base = site.replace(/\/$/, '');
  const sorted = [...items].sort((a, b) => b.date.getTime() - a.date.getTime() || b.order - a.order);
  const lastBuild = sorted[0]?.date.toUTCString();

  const entries = sorted
    .map((item) => {
      const link = `${base}/systems/${item.slug}/`;
      const category = item.track ? `\n      <category>${escapeXml(item.track)}</category>` : '';
      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `      <pubDate>${item.date.toUTCString()}</pubDate>`,
        `      <description>${escapeXml(item.teaser)}</description>${category}`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>TAOM - Systems</title>',
    `    <link>${escapeXml(`${base}/systems/`)}</link>`,
    `    <atom:link href="${escapeXml(`${base}/systems/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    '    <description>Illustrated essays on how Tales From the Age of Men plays.</description>',
    '    <language>en</language>',
    ...(lastBuild ? [`    <lastBuildDate>${lastBuild}</lastBuildDate>`] : []),
    entries,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
}
