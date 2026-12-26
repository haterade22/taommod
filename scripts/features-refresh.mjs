// Checks the Features page (src/data/features.json) against the latest TAOM builds on GitHub and writes a report of
// what changed. Used by the "refresh the features" routine; see CLAUDE.md (Features page).
//
// The TAOM repo is private: set GITHUB_TOKEN first (PowerShell: $env:GITHUB_TOKEN = gh auth token).
//   node scripts/features-refresh.mjs                  download both builds, update the special resource tables, write the report
//   node scripts/features-refresh.mjs --public=v2.0.40 the public build moved to that release (when the owner says so)
//   node scripts/features-refresh.mjs --save           afterwards: record what was checked in src/data/features-sources.json,
//                                                      so the next report lists only what is new since this refresh
//
// Builds (since 10 Nov 2026 both are made for Bannerlord 1.5.7 and both come from release tags on bannerlord-1.5.x, the
// mod's only release line):
// - supporter: the newest release (top "## vX.Y.Z (date)" heading of that branch's CHANGELOG.md, and its tag);
// - public: the release named in features.json's builds.public.modVersion. GitHub does not record which release the
//   public download carries (the team's release channels are folders on their own PC), so it stays where it is until
//   --public=vX.Y.Z moves it.
// The old bannerlord-1.4.5 branch (Bannerlord 1.4.8) is the legacy line and is no longer shown.
// The downloaded mod files and the report go to <temp>/taom-features-refresh/ (printed at the end).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = 'haterade22/TAOM';
const SUPPORTER_BRANCH = 'bannerlord-1.5.x';
const SUPPORTER_GAME = /^v?1\.5/;
const publicArg = (process.argv.find((a) => a.startsWith('--public=')) || '').slice('--public='.length);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const dataDir = path.join(root, 'src', 'data');
const featuresFile = path.join(dataDir, 'features.json');
const sourcesFile = path.join(dataDir, 'features-sources.json');
const workDir = path.join(os.tmpdir(), 'taom-features-refresh');
const save = process.argv.includes('--save');

// The TAOM repo is private since Dec 2026: pass a token in GITHUB_TOKEN (for example from `gh auth token`) to read it.
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const auth = token ? { Authorization: `Bearer ${token}` } : {};
const api = async (url) => {
  const response = await fetch(`https://api.github.com/repos/${REPO}/${url}`, {
    headers: { 'User-Agent': 'taommod-features-refresh', Accept: 'application/vnd.github+json', ...auth },
  });
  if (!response.ok)
    throw new Error(
      `GitHub ${url}: HTTP ${response.status}${token ? '' : ' (no GITHUB_TOKEN set: the TAOM repo is private)'}`,
    );
  return response.json();
};
const raw = async (ref, file) => {
  const response = await fetch(`https://raw.githubusercontent.com/${REPO}/${ref}/${file}`, { headers: auth });
  if (!response.ok)
    throw new Error(
      `${ref}/${file}: HTTP ${response.status}${token ? '' : ' (no GITHUB_TOKEN set: the TAOM repo is private)'}`,
    );
  return response.text();
};

// --- Which commit is each build? ---
async function resolveBuilds(publicVersion) {
  // The 1.5 line's CHANGELOG.md gets one "## vX.Y.Z (date)" section per release, newest first; the top one's tag is
  // the supporter build. (Reading it costs no GitHub API call: unauthenticated use allows only 60 an hour.)
  const changelog = await raw(SUPPORTER_BRANCH, 'CHANGELOG.md');
  const releases = [...changelog.matchAll(/^## (v\d+\.\d+\.\d+) \((\d{4}-\d{2}-\d{2})\)/gm)];
  if (!releases.length) throw new Error(`No release heading in ${SUPPORTER_BRANCH}/CHANGELOG.md`);
  const tags = await api('tags?per_page=100');
  const build = async (version) => {
    const heading = releases.find((m) => m[1] === version);
    const tag = tags.find((t) => t.name === version);
    if (!tag) throw new Error(`Release ${version} has no tag`);
    // A hotfix tag (vX.Y.Z.N) is cut on its own release branch and has no heading on the main line: use its commit date.
    let date = heading && heading[2];
    if (!date && /^v\d+\.\d+\.\d+\.\d+$/.test(version)) {
      date = (await api(`commits/${tag.commit.sha}`)).commit.committer.date.slice(0, 10);
    }
    if (!date) throw new Error(`Release ${version} is not a tagged release on ${SUPPORTER_BRANCH}`);
    const sub = await raw(tag.commit.sha, 'Main/_Module/SubModule.xml');
    if (!SUPPORTER_GAME.test(gameOf(sub))) throw new Error(`${version} is not a Bannerlord 1.5 build (${gameOf(sub)})`);
    return { ref: tag.commit.sha, label: `tag ${version}`, date: `${date}T00:00:00Z` };
  };
  return { public: await build(publicVersion), supporter: await build(releases[0][1]) };
}

const gameOf = (subModule) => (subModule.match(/id="Native"[^>]*version="v?([\d.]+)/) || [])[1] || '';
const versionOf = (subModule) => (subModule.match(/<Version value="([^"]+)"/) || [])[1] || '';

// --- Settings (TaomSettings.cs: every Mod Options entry with its group, description and default) ---
function parseSettings(source) {
  const lines = source.split(/\r?\n/);
  const out = [];
  let group = '';
  let pending = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const g = line.match(/SettingPropertyGroup\("([^"]+)"/);
    if (g) group = g[1].replace(/\{=[^}]*\}/g, '');
    const p = line.match(/SettingProperty(Bool|Integer|FloatingInteger|Dropdown|Text)\("([^"]+)"/);
    if (p) {
      let block = line;
      let j = i;
      while (!/\)\]\s*$/.test(block) && j < i + 10) block += ' ' + lines[++j].trim();
      const hint = ((block.match(/HintText = "((?:[^"\\]|\\.)*)"/) || [])[1] || '').replace(/\{=[^}]*\}/g, '');
      pending = { group, name: p[2].replace(/\{=[^}]*\}/g, ''), hint };
      i = j;
      continue;
    }
    const prop = line.match(/public\s+[\w<>.]+\s+(\w+)\s*\{[^}]*\}\s*(?:=\s*(.+?);?)?$/); // a dropdown default runs onto the next lines
    if (prop && pending) {
      out.push({ ...pending, default: normaliseDefault(prop[2] || '') });
      pending = null;
    }
  }
  return out;
}

function normaliseDefault(value) {
  if (value === 'true') return 'On';
  if (value === 'false') return 'Off';
  const n = value.match(/^\(?(?:float\))?\s*(-?[\d.]+)f?$/);
  if (n) return n[1];
  if (/^".*"$/.test(value)) return value.slice(1, -1);
  return ''; // a named constant or a dropdown: not comparable here
}

const DIAGNOSTIC = /diagnos|debug|census|test mode|probe/i;

// --- Download one build ---
async function loadBuild(id, build) {
  const dir = path.join(workDir, id);
  fs.mkdirSync(dir, { recursive: true });
  const get = async (file) => {
    const text = await raw(build.ref, file);
    fs.writeFileSync(path.join(dir, path.basename(file)), text);
    return text;
  };
  const sub = await get('Main/_Module/SubModule.xml');
  const settingsSource = await get('Main/Features/TaomSettings.cs');
  const careers = await get('Main/_Module/ModuleData/career_system/taom_careers.xml').catch(() => '');
  const tree = await api(`git/trees/${build.ref}?recursive=1`);
  const folders = tree.tree
    .map((t) => t.path)
    .filter((p) => /^Main\/Features\/[^/]+$/.test(p) && !p.endsWith('.cs'))
    .map((p) => p.split('/')[2])
    .sort();

  // The special resource tables on the page read these.
  const tableDir = path.join(dataDir, 'special-resources', ...(id === 'public' ? ['public'] : []));
  fs.mkdirSync(tableDir, { recursive: true });
  for (const file of [
    'special_resources/special_resources_config.xml',
    'special_resources/troop_resource_costs.xml',
    'elite_emissary/elite_emissary_config.xml',
  ]) {
    fs.writeFileSync(path.join(tableDir, path.basename(file)), await raw(build.ref, `Main/_Module/ModuleData/${file}`));
  }

  // The Careers page reads these.
  const careersDir = path.join(dataDir, 'careers', ...(id === 'public' ? ['public'] : []));
  fs.mkdirSync(careersDir, { recursive: true });
  for (const file of ['taom_careers.xml', 'taom_career_choices.xml', 'taom_ability_templates.xml']) {
    const text = await raw(build.ref, `Main/_Module/ModuleData/career_system/${file}`);
    fs.writeFileSync(path.join(careersDir, file), text);
  }

  const settings = parseSettings(settingsSource);
  return {
    ...build,
    modVersion: versionOf(sub),
    game: gameOf(sub),
    settings,
    groups: [...new Set(settings.map((s) => s.group))].sort(),
    folders,
    careerCount: (careers.replace(/<!--[\s\S]*?-->/g, '').match(/<Career\s/g) || []).length,
    settingCount: settings.filter((s) => !DIAGNOSTIC.test(s.group) && !DIAGNOSTIC.test(s.name)).length,
  };
}

// --- The page's cards as each build sees them (same rules as features.astro) ---
function cardsIn(features, build) {
  return features.sections.flatMap((section) =>
    section.cards
      .filter((card) => !card.coming && (!card.only || card.only === build))
      .map((card) => ({
        section: section.id,
        ...(build === 'public' && card.public ? { ...card, ...card.public } : card),
        raw: card,
      })),
  );
}

const roundedCount = (n) => `${Math.floor(n / 100) * 100}+`;

async function main() {
  const features = JSON.parse(fs.readFileSync(featuresFile, 'utf8'));
  const previous = fs.existsSync(sourcesFile) ? JSON.parse(fs.readFileSync(sourcesFile, 'utf8')) : null;
  fs.rmSync(workDir, { recursive: true, force: true });
  fs.mkdirSync(workDir, { recursive: true });

  const refs = await resolveBuilds(publicArg || features.builds.public.modVersion);
  const builds = {
    public: await loadBuild('public', refs.public),
    supporter: await loadBuild('supporter', refs.supporter),
  };
  // The newest development code (not released yet): what the Coming soon section can draw on.
  const devSource = await raw(SUPPORTER_BRANCH, 'Main/Features/TaomSettings.cs');
  fs.mkdirSync(path.join(workDir, 'development'), { recursive: true });
  fs.writeFileSync(path.join(workDir, 'development', 'TaomSettings.cs'), devSource);
  const devSettings = parseSettings(devSource);

  if (save) {
    const snapshot = Object.fromEntries(
      Object.entries(builds).map(([id, b]) => [
        id,
        { ref: b.ref, label: b.label, date: b.date, modVersion: b.modVersion, groups: b.groups, folders: b.folders },
      ]),
    );
    fs.writeFileSync(
      sourcesFile,
      JSON.stringify({ checkedAt: new Date().toISOString().slice(0, 10), builds: snapshot }, null, 2) + '\n',
    );
    console.log(`Saved what was checked to ${path.relative(root, sourcesFile)}.`);
    return;
  }

  const r = [];
  r.push('# Features refresh report', '');
  r.push(
    `Mod files for both builds are in ${workDir} (public/, supporter/: TaomSettings.cs, SubModule.xml, taom_careers.xml).`,
    '',
  );

  for (const id of ['public', 'supporter']) {
    const b = builds[id];
    const page = features.builds[id];
    // The 11 Nov 2026 snapshot held one build ("build"); it is the baseline for both.
    const before = previous?.builds?.[id] ?? previous?.build;
    r.push(`## ${page.label} build`, '');
    r.push(
      `- Source: ${b.label}, commit ${b.ref.slice(0, 8)} (${b.date.slice(0, 10)}), TAOM ${b.modVersion}, Bannerlord ${b.game}`,
    );
    r.push(
      `- Page says: TAOM ${page.modVersion}, released ${page.released}, ${page.careerCount} careers, ${page.modOptionsCount} Mod Options`,
    );
    r.push(
      `- Now: ${b.careerCount} careers, ${b.settingCount} Mod Options (excluding diagnostics) -> "${roundedCount(b.settingCount)}"`,
    );
    if (b.modVersion !== page.modVersion)
      r.push(`- **New version: ${page.modVersion} -> ${b.modVersion}.** Update modVersion and released.`);
    r.push('');

    // Commits since the last refresh (feature and balance subjects are the useful ones).
    if (before?.ref && before.ref !== b.ref) {
      try {
        const cmp = await api(`compare/${before.ref}...${b.ref}`);
        const subjects = cmp.commits
          .map((c) => c.commit.message.split('\n')[0])
          .filter((s) => /^(feat|balance)/i.test(s));
        r.push(`### Feature commits since the last refresh (${cmp.total_commits} commits in all)`, '');
        r.push(...(subjects.length ? subjects.map((s) => `- ${s}`) : ['- none']), '');
      } catch (e) {
        r.push(`(Could not list commits since the last refresh: ${e.message})`, '');
      }
    }

    // New Mod Options groups and feature folders since the last refresh: likely new features.
    if (before) {
      const newGroups = b.groups.filter((g) => !before.groups.includes(g) && !DIAGNOSTIC.test(g));
      const goneGroups = before.groups.filter((g) => !b.groups.includes(g));
      const newFolders = b.folders.filter((f) => !before.folders.includes(f));
      const goneFolders = before.folders.filter((f) => !b.folders.includes(f));
      r.push('### New since the last refresh', '');
      r.push(`- New Mod Options groups: ${newGroups.join(', ') || 'none'}`);
      for (const g of newGroups) {
        for (const s of b.settings.filter((x) => x.group === g))
          r.push(`  - ${s.name} = ${s.default || '?'}: ${s.hint}`);
      }
      r.push(`- Removed Mod Options groups: ${goneGroups.join(', ') || 'none'}`);
      r.push(`- New feature folders (Main/Features): ${newFolders.join(', ') || 'none'}`);
      r.push(`- Removed feature folders: ${goneFolders.join(', ') || 'none'}`, '');
    } else {
      r.push('(No earlier refresh recorded: run with --save at the end so the next report can list what is new.)', '');
    }

    // Every setting the page names, checked against this build.
    const byName = new Map(b.settings.map((s) => [s.name, s]));
    const problems = [];
    for (const card of cardsIn(features, id)) {
      for (const s of card.settings || []) {
        const found = byName.get(s.name);
        if (!found)
          problems.push(
            `- "${card.title}": setting "${s.name}" is not in this build (renamed, removed, or card should not show here)`,
          );
        else if (found.default && found.default !== s.default)
          problems.push(`- "${card.title}": "${s.name}" default is ${found.default}, page says ${s.default}`);
      }
    }
    r.push('### Settings on the page', '');
    r.push(...(problems.length ? problems : ['- all match']), '');
  }

  // Supporter-only cards whose settings all exist in the public build may have reached it.
  const pubNames = new Set(builds.public.settings.map((s) => s.name));
  const reached = features.sections
    .flatMap((s) => s.cards)
    .filter((c) => c.only === 'supporter' && c.settings?.length && c.settings.every((s) => pubNames.has(s.name)));
  r.push('## Development-only cards that may now be in the public build', '');
  r.push(...(reached.length ? reached.map((c) => `- ${c.title}`) : ['- none']), '');

  // Descriptions that differ between builds for settings the page shows: a hint that a card needs a public version.
  const supByName = new Map(builds.supporter.settings.map((s) => [s.name, s]));
  const diffs = [];
  for (const card of features.sections.flatMap((s) => s.cards).filter((c) => !c.only && !c.public)) {
    for (const s of card.settings || []) {
      const a = builds.public.settings.find((x) => x.name === s.name);
      const b = supByName.get(s.name);
      if (a && b && a.hint !== b.hint)
        diffs.push(`- "${card.title}" / ${s.name}\n  - public: ${a.hint}\n  - development: ${b.hint}`);
    }
  }
  r.push('## Cards shown the same in both builds whose setting descriptions differ', '');
  r.push(...(diffs.length ? diffs : ['- none']), '');

  // Coming soon: has a card's feature reached a release?
  const supNames = new Set(builds.supporter.settings.map((s) => s.name));
  const devNames = new Set(devSettings.map((s) => s.name));
  const comingCards = features.sections.flatMap((s) => s.cards).filter((card) => card.coming);
  r.push('## Coming soon cards', '');
  for (const card of comingCards) {
    const watch = card.watch || [];
    const inSup = watch.filter((n) => supNames.has(n));
    const inPub = watch.filter((n) => pubNames.has(n));
    const gone = watch.filter((n) => !devNames.has(n) && !supNames.has(n));
    let state = 'still only in development';
    if (inPub.length) state = `**now in the PUBLIC build** (${inPub.join(', ')})`;
    else if (inSup.length)
      state = `**now in the Development Build release** (${inSup.join(', ')}): move out of Coming soon`;
    if (gone.length) state += `; no longer in the code at all: ${gone.join(', ')} (dropped or renamed?)`;
    if (!watch.length) state = 'no watch list: check by hand';
    r.push(`- ${card.title}: ${state}`);
  }
  r.push('');

  // In the development code but not in the supporter release, and not watched by any Coming soon card yet.
  const watched = new Set(comingCards.flatMap((card) => card.watch || []));
  // A setting counts as covered when a Coming soon card watches any setting of its Mod Options group; parked
  // features and per-realm colour fields are left out.
  const watchedGroups = new Set(devSettings.filter((s) => watched.has(s.name)).map((s) => s.group));
  const newDev = devSettings.filter(
    (s) =>
      !supNames.has(s.name) &&
      !watchedGroups.has(s.group) &&
      !DIAGNOSTIC.test(s.group) &&
      !DIAGNOSTIC.test(s.name) &&
      !/^Parked/i.test(s.hint) &&
      !/Realm Colours/.test(s.group),
  );
  r.push('## In development, not on the page yet (candidates for Coming soon)', '');
  if (!newDev.length) r.push('- none');
  for (const s of newDev) r.push(`- [${s.group}] ${s.name} = ${s.default || '?'}: ${s.hint}`);
  r.push('');

  const reportFile = path.join(workDir, 'report.md');
  fs.writeFileSync(reportFile, r.join('\n'));
  console.log(`Special resource tables and career data updated for both builds.`);
  console.log(`Report: ${reportFile}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
