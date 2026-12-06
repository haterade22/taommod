// Copies the system newsletters into src/content/systems/<slug>/ as essays for the site.
// Usage: node scripts/import-system-essays.mjs [slug ...]   (no slug: every essay in scripts/system-essays.json)
// Each picture becomes a WebP of at most 1600 px wide, so the repo stays small. The text is kept word for word;
// only the H1 (the layout prints the title) and a header picture line at the top are taken out.
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(path.join(here, 'system-essays.json'), 'utf8'));
const outRoot = path.join(here, '..', 'src', 'content', 'systems');
const publicRoot = path.join(here, '..', 'public', 'images', 'systems');
const wanted = new Set(process.argv.slice(2));

const yaml = (v) => `'${String(v).replace(/'/g, "''")}'`;

async function toWebp(src, dest) {
  await sharp(src).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(dest);
}

for (const essay of config.essays) {
  if (wanted.size && !wanted.has(essay.slug)) continue;
  const srcPath = path.join(config.root, essay.source);
  const srcDir = path.dirname(srcPath);
  const outDir = path.join(outRoot, essay.slug);
  const publicDir = path.join(publicRoot, essay.slug);
  rmSync(outDir, { recursive: true, force: true });
  rmSync(publicDir, { recursive: true, force: true });
  // A held essay (a fact, a link or its header art is owed) is left out unless named on the command line.
  const held = essay.hold ?? essay.headerOwed;
  if (held && !wanted.has(essay.slug)) {
    console.log(`${essay.slug}: held (${held})`);
    continue;
  }
  mkdirSync(outDir, { recursive: true });

  let text = readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n');
  if (essay.postMarker) text = text.slice(text.indexOf(essay.postMarker) + essay.postMarker.length);
  if (essay.endMarker && text.includes(essay.endMarker)) text = text.slice(0, text.indexOf(essay.endMarker));
  const lines = text.trim().split('\n');
  if (lines[0].startsWith('# ')) lines.shift();
  while (lines.length && lines[0].trim() === '') lines.shift();
  if (/^!\[[^\]]*\]\([^)]*(00_|header)[^)]*\)$/.test(lines[0] ?? '')) lines.shift();
  let body = lines.join('\n').trim() + '\n';

  // A line "[IMAGE 01: 01_name.png]" stands for upload/01_name.png; its alt text is in the letter's preview page.
  if (/^\[IMAGE \d+: [^\]]+\]$/m.test(body)) {
    const preview = readFileSync(path.join(srcDir, 'newsletter_PREVIEW.html'), 'utf8');
    body = body.replace(/^\[IMAGE \d+: ([^\]]+)\]$/gm, (_, file) => {
      const alt = preview.match(new RegExp(`<img src="upload/${file.replace(/\./g, '\\.')}" alt="([^"]+)"`))?.[1];
      if (!alt) throw new Error(`${essay.slug}: no alt text for upload/${file} in newsletter_PREVIEW.html`);
      const text = alt
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&');
      return `![${text}](upload/${file})`;
    });
  }

  const seen = new Map();
  for (const [, ref] of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)) {
    if (seen.has(ref) || /^https?:/.test(ref)) continue;
    const name = path.basename(ref).replace(/\.\w+$/, '.webp');
    await toWebp(path.join(srcDir, ref), path.join(outDir, name));
    seen.set(ref, `./${name}`);
  }
  for (const [ref, local] of seen) body = body.split(`](${ref})`).join(`](${local})`);

  // Astro does not process a picture inside an HTML block, so those pictures are served from public/.
  const htmlSeen = new Map();
  for (const [, ref] of body.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) {
    if (htmlSeen.has(ref) || /^(https?:|\/)/.test(ref)) continue;
    const name = path.basename(ref).replace(/\.\w+$/, '.webp');
    mkdirSync(publicDir, { recursive: true });
    await toWebp(path.join(srcDir, ref), path.join(publicDir, name));
    htmlSeen.set(ref, `/images/systems/${essay.slug}/${name}`);
  }
  for (const [ref, url] of htmlSeen) body = body.split(`src="${ref}"`).join(`src="${url}"`);
  await toWebp(path.join(config.root, essay.header), path.join(outDir, 'header.webp'));

  const date = (essay.date ?? statSync(srcPath).mtime.toISOString()).slice(0, 10);
  const front = [
    '---',
    `title: ${yaml(essay.title)}`,
    `order: ${essay.order}`,
    `track: ${yaml(essay.track)}`,
    `status: ${essay.status}`,
    `teaser: ${yaml(essay.teaser)}`,
    `header: ./header.webp`,
    `date: ${date}`,
    ...(essay.built ? [`built: ${essay.built}`] : []),
    `source: ${yaml(essay.source)}`,
    '---',
    '',
  ].join('\n');
  writeFileSync(path.join(outDir, 'index.md'), front + body);
  console.log(`${essay.slug}: ${seen.size} pictures, ${htmlSeen.size} in HTML blocks, + header`);
}
