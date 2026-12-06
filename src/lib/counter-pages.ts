import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parseAllClans } from './parse-clans';
import { parseKingdomsFromXslt } from './parse-kingdoms';

const LEGACY_FACTION_ROUTES = ['gondor', 'mordor'];

export function collectStaticPagePaths(pagesDir: string): string[] {
  const paths: string[] = [];

  const walk = (dir: string, relPrefix: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(path.join(dir, entry.name), rel);
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith('.astro')) continue;
      if (entry.name.includes('[') || rel === '404.astro') continue;

      const withoutExt = rel.slice(0, -'.astro'.length);
      if (withoutExt === 'index') {
        paths.push('/');
      } else if (withoutExt.endsWith('/index')) {
        paths.push(`/${withoutExt.slice(0, -'/index'.length)}/`);
      } else {
        paths.push(`/${withoutExt}/`);
      }
    }
  };

  if (existsSync(pagesDir)) walk(pagesDir, '');
  return paths;
}

export function collectSystemSlugs(contentDir: string): string[] {
  if (!existsSync(contentDir)) return [];
  return readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && existsSync(path.join(contentDir, entry.name, 'index.md')))
    .map((entry) => entry.name);
}

export function buildCounterPages(options?: {
  pagesDir?: string;
  contentDir?: string;
  systemSlugs?: readonly string[];
  kingdomIds?: readonly string[];
  clanIds?: readonly string[];
  factionRouteIds?: readonly string[];
}): string[] {
  const pagesDir = options?.pagesDir ?? path.join(process.cwd(), 'src', 'pages');
  const contentDir = options?.contentDir ?? path.join(process.cwd(), 'src', 'content', 'systems');
  const systemSlugs = options?.systemSlugs ?? collectSystemSlugs(contentDir);
  const kingdomIds = options?.kingdomIds ?? parseKingdomsFromXslt().map((kingdom) => kingdom.id);
  const clanIds = options?.clanIds ?? parseAllClans().map((clan) => clan.id);
  const factionRouteIds = options?.factionRouteIds ?? [...kingdomIds, ...LEGACY_FACTION_ROUTES];

  const paths = new Set<string>(collectStaticPagePaths(pagesDir));
  for (const slug of systemSlugs) paths.add(`/systems/${slug}/`);
  for (const id of kingdomIds) paths.add(`/kingdoms/${id}/`);
  for (const id of factionRouteIds) paths.add(`/factions/${id}/`);
  for (const id of clanIds) paths.add(`/clans/${id}/`);

  return Array.from(paths).sort();
}
