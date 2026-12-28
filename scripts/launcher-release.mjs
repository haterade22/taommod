// Brings the Download page to the TAOM Launcher that is live now: reads the two manifests on dl.taommod.com, writes
// src/data/launcher.json and puts an entry at the top of CHANGELOG.md. Run by the launcher's release after its upload;
// by hand:
//   node scripts/launcher-release.mjs          write both files
//   node scripts/launcher-release.mjs --check  write nothing; exit 1 when the page is behind
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const BASE = 'https://dl.taommod.com/launcher';
const FILES = { windows: 'LOTRAOM.Launcher.exe', linux: 'LOTRAOM.Launcher' };

function system(manifest, name) {
  const file = FILES[name];
  if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) throw new Error(`${name}: not a version: ${manifest.version}`);
  const entry = manifest.files.find((f) => f.path === file);
  if (!entry) throw new Error(`${name}: the manifest names no ${file}`);
  if (!/^[0-9a-f]{64}$/.test(entry.sha256)) throw new Error(`${name}: not a SHA-256: ${entry.sha256}`);
  return { file, url: `${BASE}/${name}/${manifest.version}/${file}`, sha256: entry.sha256 };
}

export function launcherFrom(windows, linux) {
  const values = { version: windows.version, windows: system(windows, 'windows'), linux: system(linux, 'linux') };
  if (windows.version !== linux.version)
    throw new Error(`Windows has ${windows.version}, Linux has ${linux.version}: wait until both are out`);
  return values;
}

export function changelogWith(text, version, now) {
  const top = text.match(/^## \[(\d+)\.(\d+)\.(\d+)\]/m);
  if (!top) throw new Error('CHANGELOG.md has no version heading');
  const day = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'America/Chicago',
  });
  const entry =
    `## [${top[1]}.${top[2]}.${Number(top[3]) + 1}] — ${day} — TAOM Launcher ${version} on the Download page\n\n` +
    `- The Download page links the TAOM Launcher ${version} for Windows and Linux, with the SHA-256 of each file.\n\n`;
  return text.slice(0, top.index) + entry + text.slice(top.index);
}

async function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dataFile = path.join(root, 'src', 'data', 'launcher.json');
  const read = async (name) => {
    const response = await fetch(`${BASE}/${name}/manifest.json`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${name} manifest: HTTP ${response.status}`);
    return response.json();
  };
  const live = launcherFrom(await read('windows'), await read('linux'));
  const text = JSON.stringify(live, null, 2) + '\n';
  if (fs.readFileSync(dataFile, 'utf8').replace(/\r\n/g, '\n') === text) {
    console.log(`The Download page already names ${live.version}.`);
    return 0;
  }
  if (process.argv.includes('--check')) {
    console.log(`BEHIND: the live launcher is ${live.version}, the page has other values.`);
    return 1;
  }
  const changelog = path.join(root, 'CHANGELOG.md');
  const next = changelogWith(fs.readFileSync(changelog, 'utf8'), live.version, new Date());
  fs.writeFileSync(dataFile, text);
  fs.writeFileSync(changelog, next);
  console.log(`Written: launcher ${live.version} in src/data/launcher.json and CHANGELOG.md.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main();
