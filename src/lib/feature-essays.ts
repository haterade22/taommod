/** Maps a Features card title to its system essay slug when that essay is published in src/content/systems/. */
const FEATURE_ESSAY_RULES: readonly { pattern: RegExp; slug: string }[] = [
  { pattern: /\bfighting styles?\b|\bculture battle styles?\b/i, slug: 'fighting-styles' },
  { pattern: /\btroop roles?\b/i, slug: 'troop-roles' },
  { pattern: /\bstatus effects?\b/i, slug: 'status-effects' },
  { pattern: /\bthe board\b|\bhex battles?\b/i, slug: 'the-board-is-set' },
  { pattern: /\bcrash reports?\b/i, slug: 'crash-reports' },
  { pattern: /\bco-?op(?:\s+tools?)?\b/i, slug: 'co-op-tools' },
  { pattern: /\b(?:updater|launcher)\b/i, slug: 'updater' },
];

export function essayLinkForCard(
  title: string,
  publishedSlugs: ReadonlySet<string>,
): { href: string; label: string } | undefined {
  for (const rule of FEATURE_ESSAY_RULES) {
    if (rule.pattern.test(title) && publishedSlugs.has(rule.slug)) {
      return { href: `/systems/${rule.slug}/`, label: 'Read the system essay' };
    }
  }
  return undefined;
}
