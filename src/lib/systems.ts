// Shared rules for the system essays in src/content/systems/: status labels, order, teasers and the
// standards each essay must meet before it builds (status truth, a header, no missing picture, no placeholder).

export const STATUS_LABELS = {
  public: 'Public Build',
  development: 'Development Build',
  'next-development': 'Next Development Build',
  testing: 'Tester Build',
  design: 'In design',
  tools: 'Tools',
  behind: 'Behind the scenes',
} as const;

export type Status = keyof typeof STATUS_LABELS;

export const TRACKS = ['Battle', 'War and campaign', 'Kingdoms', 'Tools', 'Monthly'] as const;

export interface EssayMeta {
  slug: string;
  title: string;
  order: number;
  track: string;
  status: Status;
  teaser: string;
}

const REQUIRED = ['title', 'order', 'track', 'status', 'teaser', 'header', 'date'];

/** Reads the simple `key: value` frontmatter the essays use. Values may be single- or double-quoted. */
export function parseFrontmatter(text: string): { data: Record<string, string>; body: string } {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text };
  const data: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z]\w*):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) v = v.slice(1, -1);
    data[kv[1]] = v.replace(/''/g, "'");
  }
  return { data, body: m[2] };
}

export const sortEssays = <T extends { order: number }>(list: T[]): T[] => [...list].sort((a, b) => a.order - b.order);

export function nextEssay<T extends { order: number; slug: string }>(list: T[], slug: string): T | undefined {
  const sorted = sortEssays(list);
  const i = sorted.findIndex((e) => e.slug === slug);
  return i >= 0 ? sorted[i + 1] : undefined;
}

export const essayUrl = (slug: string) => `https://taommod.com/systems/${slug}/`;

/** The Discord text: title, status and group, the essay's own teaser line, and the link. No number of its own. */
export function discordTeaser(e: EssayMeta): string {
  return `**${e.title}**\n${STATUS_LABELS[e.status]} · ${e.track}\n${e.teaser}\n${essayUrl(e.slug)}?from=discord`;
}

/** Lists every standard the essay breaks; an empty list means it may build. `exists` checks a path relative to its folder, or under public/ when it starts with a slash. */
export function checkEssay(text: string, exists: (relPath: string) => boolean): string[] {
  const { data, body } = parseFrontmatter(text);
  const problems: string[] = [];
  for (const key of REQUIRED) if (!data[key]) problems.push(`missing field: ${key}`);
  if (data.status && !(data.status in STATUS_LABELS))
    problems.push(`status "${data.status}" is not one of ${Object.keys(STATUS_LABELS).join(', ')}`);
  if (data.header && !exists(data.header)) problems.push(`missing image ${data.header}`);
  if (/^# /m.test(body)) problems.push('body has its own H1; the layout prints the title');
  if (/[–—]/.test(text)) problems.push('body has an em or en dash');
  // The builds are Public, Development and Tester; no build is sold, so none is named for supporters.
  for (const m of text.matchAll(/\bsupporters?['’]?\s+builds?\b/gi))
    problems.push(`old build name: ${m[0]} (write Development Build)`);
  for (const m of body.matchAll(/\[(?:IMAGE\s*\d+\s*:|PUT THE |TODO|TBD)[^\]]*\]/gi))
    problems.push(`placeholder left in the text: ${m[0]}`);
  // Markdown pictures sit beside the essay; pictures in HTML blocks are served from public/.
  for (const m of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)|<img[^>]*\ssrc="([^"]+)"/g)) {
    const src = m[1] ?? m[2];
    if (!/^https?:/.test(src) && !exists(src)) problems.push(`missing image ${src}`);
  }
  return problems;
}
