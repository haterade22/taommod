// Turns a progress report that went out in Discord into a news page: same text, same pictures.
// Usage: node scripts/import-report.mjs <report.md> <folder with its pictures>
// The report is a file docs/releases/YYYY-MM-DD-progress-discord.md of the TAOM repository. Its notes name one
// picture for each message: "- Picture 1: 1_uruks.jpg | Uruks of Isengard on the run". Run it only after the post is out.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const yaml = (v) => `'${String(v).replace(/'/g, "''")}'`;
const webp = (file) => file.replace(/\.\w+$/, '.webp');

/** Discord shows each line on its own; Markdown joins them, so a plain line gets a break and a list ends with a gap. */
function keepLines(text) {
  const plain = (line) => line.trim() !== '' && !/^(#|- |!\[)/.test(line);
  const lines = text.split('\n');
  return lines
    .map((line, i) => {
      const next = lines[i + 1] ?? '';
      if (line.startsWith('- ') && plain(next)) return `${line}\n`;
      return plain(line) && plain(next) ? `${line}  ` : line;
    })
    .join('\n');
}

/** The page of one report: title, teaser, header picture, the other pictures and the Markdown text. */
export function reportPage(markdown) {
  // The site never says "patron" (scripts/banned-words.mjs); it says supporter. Web addresses and picture names stay.
  const text = markdown
    .replace(/\r\n/g, '\n')
    .replace(/https?:\/\/\S+|^- Picture \d+: [^|\n]+|\bpatron(?=s?\b)/gim, (m) =>
      /^patron$/i.test(m) ? (m[0] === 'P' ? 'Supporter' : 'supporter') : m,
    );
  const [inside, notes = ''] = text.split(/^=+ END =+$/m);
  const messages = inside
    .split(/^=+ MESSAGE \d+ of \d+ =+$/m)
    .slice(1)
    .map((m) => m.trim());
  if (!messages.length) throw new Error('no message in the report');
  const discordOnly = inside.match(/<(?:[#@:]|a:|t:)[^>]*>|\|\|/);
  if (discordOnly) throw new Error(`only Discord understands ${discordOnly[0]}: write it in words`);

  const [first, ...rest] = messages[0].split('\n');
  const title = first.match(/^# [^\p{L}]*(.+)$/u)?.[1];
  if (!title) throw new Error('the first message has no title line');
  messages[0] = rest.join('\n').trim();

  const pictures = new Map(
    [...notes.matchAll(/^- Picture (\d+): (\S+) \| (.+)$/gm)].map(([, n, file, alt]) => [Number(n), { file, alt }]),
  );
  const header = pictures.get(1);
  if (!header) throw new Error('the notes name no Picture 1');
  const used = [...pictures.keys()].filter((n) => n <= messages.length).length;
  if (used !== (notes.match(/^\s*[-*]?\s*picture\s*\d/gim) ?? []).length)
    throw new Error('a picture line would be lost: one line for each message, no space in a file name');

  const teaser = messages[0].split('\n')[0].replace(/\*/g, '');
  const body = messages.map((message, i) => {
    const picture = i > 0 && pictures.get(i + 1);
    return (picture ? `![${picture.alt}](./${webp(picture.file)})\n\n` : '') + keepLines(message);
  });
  const later = [...pictures].filter(([n]) => n > 1).map(([, p]) => p.file);
  return { title, teaser, header, pictures: later, body: body.join('\n\n') + '\n' };
}

async function main([report, folder]) {
  const slug = path.basename(report ?? '').match(/^(\d{4}-\d{2}-\d{2})-progress-discord\.md$/);
  if (!slug || !folder) throw new Error('usage: import-report.mjs <YYYY-MM-DD-progress-discord.md> <picture folder>');
  const page = reportPage(readFileSync(report, 'utf8'));
  const { default: sharp } = await import('sharp');
  const here = path.dirname(fileURLToPath(import.meta.url));
  const out = path.join(here, '..', 'src', 'content', 'reports', `${slug[1]}-progress`);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const toWebp = (file, name) =>
    sharp(path.join(folder, file))
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(out, name));
  await toWebp(page.header.file, 'header.webp');
  for (const file of page.pictures) await toWebp(file, webp(file));
  const front = [
    '---',
    `title: ${yaml(page.title)}`,
    `teaser: ${yaml(page.teaser)}`,
    'header: ./header.webp',
    `headerAlt: ${yaml(page.header.alt)}`,
    `date: ${slug[1]}`,
    '---',
    '',
  ];
  writeFileSync(path.join(out, 'index.md'), front.join('\n') + page.body);
  console.log(`${path.relative(process.cwd(), out)}: ${page.pictures.length + 1} pictures`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main(process.argv.slice(2));
