/**
 * Careers, their choice trees, and their abilities, read from the mod's XML files in src/data/careers/
 * (Development Build) and src/data/careers/public/ (Public Build). Used by /mod-info/careers/.
 */
import fs from 'fs';
import path from 'path';
import { XMLParser } from 'fast-xml-parser';
import type { Build } from './parse-special-resources';
import { getCultureDisplayName, getDataDir, stripLocKey } from './xml-shared';

export interface CareerChoice {
  type: 'Passive' | 'Keystone';
  description: string;
}

export interface CareerChoiceGroup {
  name: string;
  tier: number;
  maxPicks?: number;
  choices: CareerChoice[];
}

export interface CareerTier {
  tier: number;
  unlockLevel: number;
  groups: CareerChoiceGroup[];
}

export interface CareerAbility {
  name: string;
  tooltip: string;
}

export interface Career {
  slug: string;
  name: string;
  description: string;
  ranks: [string, string, string];
  cultures: string[];
  ability: CareerAbility;
  rootText: string;
  treeVersion: number;
  pointLevels: number[];
  tiers: CareerTier[];
}

export interface CareersData {
  maxPerkPoints: number;
  retrainGoldBase: number;
  retrainGoldPerLevel: number;
  careers: Career[];
}

interface XmlCulture {
  '@_id'?: string;
}

interface XmlGroupRef {
  '@_id'?: string;
}

interface XmlCareer {
  '@_id'?: string;
  '@_display_name'?: string;
  '@_description'?: string;
  '@_rank1_name'?: string;
  '@_rank2_name'?: string;
  '@_rank3_name'?: string;
  '@_ability_template_id'?: string;
  '@_root_choice_id'?: string;
  '@_tree_version'?: string;
  '@_point_levels'?: string;
  EligibleCultures?: { Culture?: XmlCulture[] };
  ChoiceGroups?: { Group?: XmlGroupRef[] };
}

interface XmlChoice {
  '@_id'?: string;
  '@_type'?: string;
  '@_description'?: string;
}

interface XmlChoiceGroup {
  '@_id'?: string;
  '@_display_name'?: string;
  '@_career_id'?: string;
  '@_tier'?: string;
  '@_max_picks'?: string;
  Choice?: XmlChoice[];
}

interface XmlAbilityTemplate {
  '@_id'?: string;
  '@_display_name'?: string;
  '@_tooltip'?: string;
}

export const TIER_UNLOCK_LEVELS: Record<number, number> = {
  1: 1,
  2: 10,
  3: 20,
};

const xml = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  isArray: (name) => ['Career', 'Culture', 'Group', 'Choice', 'ChoiceGroup', 'AbilityTemplate'].includes(name),
});

const cleanText = (value?: string): string => stripLocKey((value ?? '').trim()).trim();

export function slugifyCareerName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['\u2019]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function read(build: Build, file: string): string | null {
  const full = path.join(getDataDir(), 'careers', ...(build === 'public' ? ['public'] : []), file);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf-8') : null;
}

export function parseCareers(build: Build = 'supporter'): CareersData {
  const empty: CareersData = { maxPerkPoints: 0, retrainGoldBase: 0, retrainGoldPerLevel: 0, careers: [] };
  const careersXml = read(build, 'taom_careers.xml');
  const choicesXml = read(build, 'taom_career_choices.xml');
  const abilitiesXml = read(build, 'taom_ability_templates.xml');
  if (!careersXml || !choicesXml || !abilitiesXml) return empty;

  const careersRoot = xml.parse(careersXml).Careers;
  if (!careersRoot) return empty;

  const maxPerkPoints = Number(careersRoot['@_max_perk_points'] ?? 0);
  const retrainGoldBase = Number(careersRoot['@_retrain_gold_base'] ?? 0);
  const retrainGoldPerLevel = Number(careersRoot['@_retrain_gold_per_level'] ?? 0);

  const choicesRoot = xml.parse(choicesXml).CareerChoices ?? {};
  const rootChoiceById = new Map<string, string>();
  for (const choice of (choicesRoot.Choice ?? []) as XmlChoice[]) {
    if (choice['@_id']) rootChoiceById.set(choice['@_id'], cleanText(choice['@_description']));
  }

  const groupById = new Map<string, CareerChoiceGroup>();
  const groupsByCareerId = new Map<string, CareerChoiceGroup[]>();
  for (const rawGroup of (choicesRoot.ChoiceGroup ?? []) as XmlChoiceGroup[]) {
    const groupId = rawGroup['@_id'];
    if (!groupId) continue;
    const maxPicksRaw = rawGroup['@_max_picks'];
    const group: CareerChoiceGroup = {
      name: cleanText(rawGroup['@_display_name']),
      tier: Number(rawGroup['@_tier'] ?? 1),
      ...(maxPicksRaw !== undefined && maxPicksRaw !== '' ? { maxPicks: Number(maxPicksRaw) } : {}),
      choices: (rawGroup.Choice ?? []).map((choice) => ({
        type: choice['@_type'] === 'Keystone' ? 'Keystone' : 'Passive',
        description: cleanText(choice['@_description']),
      })),
    };
    groupById.set(groupId, group);
    const careerId = rawGroup['@_career_id'];
    if (careerId) {
      const list = groupsByCareerId.get(careerId) ?? [];
      list.push(group);
      groupsByCareerId.set(careerId, list);
    }
  }

  const abilitiesRoot = xml.parse(abilitiesXml).AbilityTemplates ?? {};
  const abilityById = new Map<string, CareerAbility>();
  for (const template of (abilitiesRoot.AbilityTemplate ?? []) as XmlAbilityTemplate[]) {
    if (!template['@_id']) continue;
    abilityById.set(template['@_id'], {
      name: cleanText(template['@_display_name']),
      tooltip: cleanText(template['@_tooltip']),
    });
  }

  const careers: Career[] = ((careersRoot.Career ?? []) as XmlCareer[]).map((rawCareer) => {
    const careerId = rawCareer['@_id'] ?? '';
    const name = cleanText(rawCareer['@_display_name']);
    const cultures = [
      ...new Set(
        (rawCareer.EligibleCultures?.Culture ?? [])
          .map((c) => (c['@_id'] ?? '').trim())
          .filter(Boolean)
          .map((id) => getCultureDisplayName(id)),
      ),
    ].sort((a, b) => a.localeCompare(b));

    const refGroups = (rawCareer.ChoiceGroups?.Group ?? [])
      .map((g) => (g['@_id'] ? groupById.get(g['@_id']) : undefined))
      .filter((g): g is CareerChoiceGroup => g !== undefined);
    const careerGroups = refGroups.length > 0 ? refGroups : (groupsByCareerId.get(careerId) ?? []);

    const tiers: CareerTier[] = [1, 2, 3].map((tier) => ({
      tier,
      unlockLevel: TIER_UNLOCK_LEVELS[tier],
      groups: careerGroups.filter((g) => g.tier === tier),
    }));

    const pointLevels = (rawCareer['@_point_levels'] ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => !Number.isNaN(n));

    return {
      slug: '',
      name,
      description: cleanText(rawCareer['@_description']),
      ranks: [
        cleanText(rawCareer['@_rank1_name']),
        cleanText(rawCareer['@_rank2_name']),
        cleanText(rawCareer['@_rank3_name']),
      ],
      cultures,
      ability: abilityById.get(rawCareer['@_ability_template_id'] ?? '') ?? { name: '', tooltip: '' },
      rootText: rootChoiceById.get(rawCareer['@_root_choice_id'] ?? '') ?? '',
      treeVersion: rawCareer['@_tree_version'] ? Number(rawCareer['@_tree_version']) : 1,
      pointLevels,
      tiers,
    };
  });

  careers.sort((a, b) => (a.cultures[0] ?? '').localeCompare(b.cultures[0] ?? '') || a.name.localeCompare(b.name));

  const usedSlugs = new Set<string>();
  for (const career of careers) {
    const base = slugifyCareerName(career.name) || 'career';
    let slug = base;
    let suffix = 2;
    while (usedSlugs.has(slug)) {
      slug = `${base}-${suffix++}`;
    }
    usedSlugs.add(slug);
    career.slug = slug;
  }

  return { maxPerkPoints, retrainGoldBase, retrainGoldPerLevel, careers };
}
