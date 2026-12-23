// Makes public/coop-guide/taom-coop-guide.pdf from the built Co-op Guide page, so the PDF never says something else.
// Run after `npm run build`: `node scripts/coop-guide-pdf.mjs`. Needs Google Chrome (CHROME = its path if not found).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const out = resolve('public/coop-guide/taom-coop-guide.pdf');
const chrome = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(
  (path) => path && existsSync(path)
);
if (!chrome) throw new Error('Google Chrome not found: set CHROME to its path.');

const page = readFileSync('dist/coop-guide/index.html', 'utf8');
const start = page.indexOf('<h1', page.indexOf('<main>'));
const end = page.indexOf('</main>', start);
if (start < 0 || end < 0) throw new Error('The built page has no guide in <main>.');
const file = (path) => pathToFileURL(resolve('public', path)).href;
const body = page
  .slice(start, end)
  .replace(/<p class="pdf[\s\S]*?<\/p>/, '')
  .replaceAll('src="/', `src="${file('')}/`)
  .replaceAll('loading="lazy"', '');
if (body.includes('.pdf"')) throw new Error('The download line is still in the PDF text.');
// The title names the versions: coop-guide.test.ts reads them there and goes red when the page changes without a new PDF.
const taom = body.match(/TAOM (\d[\d.]*\d)/)?.[1];
const tools = body.match(/Tools-v(\d[\d.]*\d)\.zip/)?.[1];
if (!taom || !tools) throw new Error('The page names no TAOM version or no tools version.');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Play TAOM Together (TAOM ${taom}, tools v${tools})</title><style>
@font-face { font-family: Cinzel; src: url('${file('fonts/cinzel-latin.woff2')}'); font-weight: 400 900; }
@font-face { font-family: 'EB Garamond'; src: url('${file('fonts/eb-garamond-latin.woff2')}'); font-weight: 400 800; }
@page { size: 148mm 210mm; margin: 0; }
* { box-sizing: border-box; print-color-adjust: exact; }
html { background: #17130f; }
body { margin: 0; padding: 0 17px; color: #e9dfc9; font: 17px/1.5 'EB Garamond', serif; overflow-wrap: anywhere; }
h1 { margin: 22px 0 0; text-align: center; color: #f0d68f; font: 700 27px/1.3 Cinzel, serif; font-variant: small-caps; }
h2 { margin: 0 0 12px; padding: 10px 0 6px; color: #f0d68f; font: 700 19px/1.3 Cinzel, serif; font-variant: small-caps;
  border-bottom: 1px solid #5a4a2b; break-before: page; break-after: avoid; }
a { color: #f0d68f; }
.ver { margin: 2px 0 14px; text-align: center; color: #d9b45f; font: 700 13px Cinzel, serif; letter-spacing: 3px;
  text-transform: uppercase; }
.intro, .step { border: 1px solid #5a4a2b; border-radius: 8px; background: #1f1a15; padding: 12px 14px; }
.step { margin: 0; break-inside: avoid; border-width: 1px; }
.step + .step { margin-top: 16px; }
.head { display: flex; gap: 12px; }
.num { flex: 0 0 36px; height: 36px; border-radius: 50%; background: #f0d68f; color: #17130f; text-align: center;
  font: 900 18px/36px Cinzel, serif; }
.txt { font-size: 18px; font-weight: 600; padding-top: 4px; min-width: 0; }
.pic { position: relative; margin-top: 10px; line-height: 0; }
.pic img { width: 100%; height: auto; border-radius: 4px; }
.pic svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.note { margin-top: 8px; font-size: 15px; opacity: 0.8; }
.guide-foot { text-align: center; }
</style></head><body>${body}</body></html>`;

const work = mkdtempSync(join(tmpdir(), 'coop-guide-'));
try {
  const source = join(work, 'guide.html');
  writeFileSync(source, html);
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--allow-file-access-from-files',
    `--user-data-dir=${join(work, 'profile')}`,
    '--virtual-time-budget=10000',
    '--no-pdf-header-footer',
    `--print-to-pdf=${out}`,
    pathToFileURL(source).href,
  ]);
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
console.log(`${out}: ${(statSync(out).size / 1e6).toFixed(1)} MB`);
