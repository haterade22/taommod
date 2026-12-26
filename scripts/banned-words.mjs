// Fails the build when a word we never use shows in text a reader sees: page text, alt, title, aria-label,
// placeholder and meta content, and RSS text. Scripts, styles, comments, class names and data attributes are not
// read, so a code key may keep its name. Runs after every build (package.json "postbuild"), so a deploy stops on it.
// The words: no build is sold, so no build is named for supporters (Mike, 2026-12-06), and no text names readers by
// payment (Mike, 2026-12-10). People are "testers and supporters", never patrons (Mike, 2026-12-24: "Ensure we state
// Testers and SUPPORTERS not Patreons"). The name of the page Patreon stays.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';

export const BANNED =
  /\bpatrons?\b|\bpatreons\b|\bsupporters?(?:['’]s?)?[\s-]+(?:only[\s-]+)?builds?\b|paid[\s-]+member/i;

const READ_ATTRIBUTES = /\b(?:alt|title|aria-label|placeholder|content)\s*=\s*"([^"]*)"/gi;

function unescape(text) {
  return text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Every piece of reader-visible text in one HTML page or feed that holds the banned word. */
export function visibleBannedHits(markup) {
  const source = markup
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (_, inner) => inner)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ');
  const attributes = [...source.matchAll(READ_ATTRIBUTES)].map((m) => m[1]);
  // A feed escapes its HTML once: unescape, then drop the tags that appear.
  const text = source.split(/<[^>]*>/).map((piece) => unescape(piece).replace(/<[^>]*>/g, ' '));
  return [...text, ...attributes.map(unescape)]
    .map((piece) => piece.replace(/\s+/g, ' ').trim())
    .filter((piece) => BANNED.test(piece));
}

function stringValues(value, out = []) {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) stringValues(item, out);
  } else if (value !== null && typeof value === 'object') {
    for (const item of Object.values(value)) stringValues(item, out);
  }
  return out;
}

/** Every string value in one JSON document that holds the banned word. Object keys are ignored. */
export function jsonBannedHits(text) {
  return stringValues(JSON.parse(text))
    .map((piece) => piece.replace(/\s+/g, ' ').trim())
    .filter((piece) => BANNED.test(piece));
}

function filesUnder(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return /\.(html|xml|json)$/i.test(entry.name) ? [path] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const root = process.argv[2] ?? 'dist';
  const found = filesUnder(root).flatMap((file) => {
    const content = readFileSync(file, 'utf8');
    const hits = /\.json$/i.test(file) ? jsonBannedHits(content) : visibleBannedHits(content);
    return hits.map((hit) => `${relative(root, file)}: ${hit.slice(0, 160)}`);
  });
  if (found.length) {
    console.error(
      `Banned word in visible text (${found.length}). Write "Development Build", or "supporters" for people:`,
    );
    for (const line of found) console.error(`  ${line}`);
    process.exit(1);
  }
  console.log('banned-words: no banned word in visible text');
}
