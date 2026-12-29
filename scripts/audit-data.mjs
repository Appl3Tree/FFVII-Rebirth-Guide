import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const failures = [];
function check(condition, message) {
  if (!condition) {
    failures.push(message);
  }
}

async function loadModules() {
  const entry = `
    export * as progressIds from './src/data/progressIds.ts';
    export * as progressLabels from './src/data/progressLabels.ts';
    export * as chapterMeta from './src/data/chapterMeta.ts';
    export * as storyWalkthrough from './src/data/storyWalkthrough.ts';
    export { EXPLORATION_SITES } from './src/data/explorationSites.ts';
    export * as worldIntel from './src/data/worldIntelAndJobs.ts';
    export * as troveSim from './src/data/troveMinigamesSim.ts';
    export * as bestiary from './src/data/enemyIntelBestiary.ts';
    export * as arsenal from './src/data/arsenalTransmuterShops.ts';
    export { WEAPON_DETAILS } from './src/data/weaponDetails.ts';
    export * as dropLookup from './src/data/bestiaryDropLookup.ts';
    export * as trophies from './src/data/trophiesAndEditions.ts';
  `;
  const result = await esbuild.build({
    stdin: {
      contents: entry,
      resolveDir: ROOT,
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`;
  return import(dataUrl);
}

function walkFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function stripComments(source, isCss = false) {
  if (isCss) {
    return source.replace(/\/\*[\s\S]*?\*\//g, '');
  }
  // Strip block comments and line comments outside string literals
  return source.replace(
    /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
    (match, strLiteral) => (strLiteral ? strLiteral : ''),
  );
}

function stripCodeOnlyComments(source) {
  // Strip comments while preserving code structure for import checks
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
}

function collectStrings(value, prefix, out) {
  if (typeof value === 'string') {
    out.push([prefix, value]);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      collectStrings(value[i], `${prefix}[${i}]`, out);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, `${prefix}.${k}`, out);
    }
  }
}

function assertUniqueIds(entries, label) {
  const seen = new Set();
  for (const entry of entries) {
    check(typeof entry.id === 'string' && entry.id.length > 0, `${label}: entry missing string id`);
    if (seen.has(entry.id)) {
      failures.push(`${label}: duplicate id "${entry.id}"`);
    }
    seen.add(entry.id);
  }
  return seen;
}

function assertSetEquality(actualSet, expectedIterable, label) {
  const expectedSet = new Set(expectedIterable);
  const missing = [];
  const extra = [];
  for (const id of expectedSet) {
    if (!actualSet.has(id)) missing.push(id);
  }
  for (const id of actualSet) {
    if (!expectedSet.has(id)) extra.push(id);
  }
  check(
    missing.length === 0 && extra.length === 0,
    `${label}: set mismatch (missing: ${missing.slice(0, 10).join(', ') || 'none'} [${missing.length}]; extra: ${extra.slice(0, 10).join(', ') || 'none'} [${extra.length}])`,
  );
}

const mods = await loadModules();
const {
  ALL_TRACKABLE_IDS,
  VALID_WATCHPOINT_IDS,
  ALL_STEP_IDS,
  ALL_CHOCOBO_STOP_IDS,
  ALL_CACHE_IDS,
  ALL_HARD_CHAPTER_IDS,
  getPerfectJobId,
  CHRONOLOGICAL_STEP_IDS,
  ALL_JOB_IDS,
  ALL_PROTO_IDS,
  ALL_EXC_IDS,
  ALL_MOOGLE_IDS,
  ALL_CLASSIFIED_IDS,
  ALL_CHOCOBO_INTEL_IDS,
  ALL_TOWER_IDS,
  ALL_FIEND_INTEL_IDS,
  ALL_DIVINE_INTEL_IDS,
  ALL_LIFESPRING_IDS,
  ALL_REGIONAL_INTEL_IDS,
  ALL_DATE_IDS,
  ALL_TROVE_IDS,
  ALL_PIANO_IDS,
  ALL_QB_CARD_IDS,
  ALL_MANUSCRIPT_IDS,
  ALL_VR_IDS,
  ALL_SHINRA_SIM_IDS,
  ALL_COLOSSEUM_IDS,
  ALL_BEAST_BG_IDS,
  ALL_WEAPON_IDS,
  ALL_BESTIARY_IDS,
  ALL_ACHIEVEMENT_IDS,
} = mods.progressIds;
const { getProgressLabel } = mods.progressLabels;
const { CHAPTER_META, CRITICAL_WATCHPOINTS } = mods.chapterMeta;
const { STORY_WALKTHROUGH } = mods.storyWalkthrough;
const { EXPLORATION_SITES } = mods;
const {
  REGION_INTEL_SUMMARIES,
  ODD_JOBS,
  PROTORELICS,
  EXCAVATIONS,
  MOOGLE_EMPORIUMS,
  CLASSIFIED_INTEL,
  AFFINITY_PILLARS,
  DATE_AND_LOVELESS_RULES,
  REGIONAL_INTEL_ITEMS,
  CH12_DATE_COMPANIONS,
} = mods.worldIntel;
const {
  TREASURE_TROVE_ITEMS,
  PIANO_SONGS,
  MINIGAME_THRESHOLDS,
  QUEENS_BLOOD_CARDS,
  QUEENS_BLOOD_SUMMARY,
  WEAPON_MANUSCRIPTS,
  PROGRESSION_CAPS,
  COMBAT_SIM_BOUTS,
  ARENA_BOUTS,
  PLAY_LOG_19_ROWS,
} = mods.troveSim;
const { ENEMY_INTEL_BESTIARY, ENEMY_SKILL_LIST } = mods.bestiary;
const { WEAPONS, ARMOR, ACCESSORIES, MATERIA, TRANSMUTER_RECIPES, ITEMS, SHOPS } = mods.arsenal;
const { WEAPON_DETAILS } = mods;
const { BESTIARY_DROP_LOOKUP } = mods.dropLookup;
const {
  FF7RB_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
  SAVE_DATA_BONUSES,
  PATCH_AND_STREAMLINED_NOTES,
} = mods.trophies;

// 1. Exact verified counts
check(CHAPTER_META.length === 14, `CHAPTER_META expected 14, got ${CHAPTER_META.length}`);
check(
  CRITICAL_WATCHPOINTS.length === 8,
  `CRITICAL_WATCHPOINTS expected 8, got ${CRITICAL_WATCHPOINTS.length}`,
);
check(
  STORY_WALKTHROUGH.length === 32,
  `STORY_WALKTHROUGH expected 32, got ${STORY_WALKTHROUGH.length}`,
);
check(
  REGION_INTEL_SUMMARIES.length === 7,
  `REGION_INTEL_SUMMARIES expected 7, got ${REGION_INTEL_SUMMARIES.length}`,
);

const worldIntelSum = REGION_INTEL_SUMMARIES.reduce((s, r) => s + r.totalWorldIntel, 0);
const chocoboStopsSum = REGION_INTEL_SUMMARIES.reduce((s, r) => s + r.chocoboStops, 0);
const cachesSum = REGION_INTEL_SUMMARIES.reduce((s, r) => s + r.caches, 0);
const partyExpSum = REGION_INTEL_SUMMARIES.reduce((s, r) => s + r.partyExp, 0);
check(worldIntelSum === 169, `REGION_INTEL_SUMMARIES totalWorldIntel sum expected 169, got ${worldIntelSum}`);
check(chocoboStopsSum === 48, `REGION_INTEL_SUMMARIES chocoboStops sum expected 48, got ${chocoboStopsSum}`);
check(cachesSum === 49, `REGION_INTEL_SUMMARIES caches sum expected 49, got ${cachesSum}`);
check(partyExpSum === 1005, `REGION_INTEL_SUMMARIES partyExp sum expected 1005, got ${partyExpSum}`);
for (const r of REGION_INTEL_SUMMARIES) {
  const rowSum =
    r.chocoboIntel +
    r.towers +
    r.fiendIntel +
    r.divineIntel +
    r.lifesprings +
    r.excavations +
    r.classifiedIntel +
    r.moogles +
    r.protorelics;
  check(
    rowSum === r.totalWorldIntel,
    `REGION_INTEL_SUMMARIES[${r.region}] component sum (${rowSum}) !== totalWorldIntel (${r.totalWorldIntel})`,
  );
}

check(ODD_JOBS.length === 36, `ODD_JOBS expected 36, got ${ODD_JOBS.length}`);
check(PROTORELICS.length === 28, `PROTORELICS expected 28, got ${PROTORELICS.length}`);
check(EXCAVATIONS.length === 10, `EXCAVATIONS expected 10, got ${EXCAVATIONS.length}`);
check(MOOGLE_EMPORIUMS.length === 7, `MOOGLE_EMPORIUMS expected 7, got ${MOOGLE_EMPORIUMS.length}`);
check(CLASSIFIED_INTEL.length === 6, `CLASSIFIED_INTEL expected 6, got ${CLASSIFIED_INTEL.length}`);
check(AFFINITY_PILLARS.length === 5, `AFFINITY_PILLARS expected 5, got ${AFFINITY_PILLARS.length}`);
check(REGIONAL_INTEL_ITEMS.length === 118, `REGIONAL_INTEL_ITEMS expected 118, got ${REGIONAL_INTEL_ITEMS.length}`);
check(CH12_DATE_COMPANIONS.length === 6, `CH12_DATE_COMPANIONS expected 6, got ${CH12_DATE_COMPANIONS.length}`);
check(
  REGIONAL_INTEL_ITEMS.length + PROTORELICS.length + EXCAVATIONS.length + MOOGLE_EMPORIUMS.length + CLASSIFIED_INTEL.length === worldIntelSum,
  'Individual World Intel checklists must cover the entire regional matrix',
);

for (const [kind, column, ids, count] of [
  ['Chocobo Intel', 'chocoboIntel', ALL_CHOCOBO_INTEL_IDS, 4],
  ['Activation Intel', 'towers', ALL_TOWER_IDS, 32],
  ['Fiend Intel', 'fiendIntel', ALL_FIEND_INTEL_IDS, 32],
  ['Divine Intel', 'divineIntel', ALL_DIVINE_INTEL_IDS, 18],
  ['Expedition Intel', 'lifesprings', ALL_LIFESPRING_IDS, 32],
]) {
  const entries = REGIONAL_INTEL_ITEMS.filter((entry) => entry.kind === kind);
  check(entries.length === count, `${kind} expected ${count}, got ${entries.length}`);
  assertSetEquality(new Set(entries.map(({ id }) => id)), ids, `${kind} IDs`);
  for (const row of REGION_INTEL_SUMMARIES) {
    const regionalCount = entries.filter(({ region }) => region === row.region).length;
    check(regionalCount === row[column], `${row.region} ${kind} expected ${row[column]}, got ${regionalCount}`);
  }
}

check(
  TREASURE_TROVE_ITEMS.length === 88,
  `TREASURE_TROVE_ITEMS expected 88, got ${TREASURE_TROVE_ITEMS.length}`,
);
const troveGpSum = TREASURE_TROVE_ITEMS.reduce((s, item) => s + (item.gpCost ?? 0), 0);
check(troveGpSum === 4510, `TREASURE_TROVE_ITEMS GP sum expected 4510, got ${troveGpSum}`);

check(PIANO_SONGS.length === 8, `PIANO_SONGS expected 8, got ${PIANO_SONGS.length}`);
check(QUEENS_BLOOD_CARDS.length === 145, `QUEENS_BLOOD_CARDS expected 145, got ${QUEENS_BLOOD_CARDS.length}`);
for (const [rarity, count, summaryCount] of [
  ['Standard', 85, QUEENS_BLOOD_SUMMARY.standardCards],
  ['Legendary', 60, QUEENS_BLOOD_SUMMARY.legendaryCards],
]) {
  const cardCount = QUEENS_BLOOD_CARDS.filter((card) => card.rarity === rarity).length;
  check(cardCount === count && summaryCount === count, `Queen's Blood ${rarity} expected ${count}, got ${cardCount} cards / ${summaryCount} in summary`);
}
check(QUEENS_BLOOD_SUMMARY.totalCards === QUEENS_BLOOD_CARDS.length, 'Queen’s Blood summary does not match card catalog size');
for (const card of QUEENS_BLOOD_CARDS) {
  check(ALL_QB_CARD_IDS[card.cardNumber - 1] === card.id, `${card.id}: card number ${card.cardNumber} does not match its ID`);
}
const lidrehl = QUEENS_BLOOD_SUMMARY.rankMilestones.find(({ bossOpponent }) => bossOpponent === 'Lidrehl');
check(/\bGhost Square\b/i.test(lidrehl?.bossLocation ?? ''), 'Queen’s Blood: Lidrehl should be listed at Ghost Square');
check(
  MINIGAME_THRESHOLDS.length === 17,
  `MINIGAME_THRESHOLDS expected 17, got ${MINIGAME_THRESHOLDS.length}`,
);

check(
  WEAPON_MANUSCRIPTS.length === 112,
  `WEAPON_MANUSCRIPTS expected 112, got ${WEAPON_MANUSCRIPTS.length}`,
);
const anyManuscripts = WEAPON_MANUSCRIPTS.filter((m) => m.difficulty === 'Any').length;
const hardManuscripts = WEAPON_MANUSCRIPTS.filter((m) => m.difficulty === 'Hard Only').length;
check(anyManuscripts === 50, `WEAPON_MANUSCRIPTS Any count expected 50, got ${anyManuscripts}`);
check(
  hardManuscripts === 62,
  `WEAPON_MANUSCRIPTS Hard Only count expected 62, got ${hardManuscripts}`,
);

check(
  COMBAT_SIM_BOUTS.length === 64,
  `COMBAT_SIM_BOUTS expected 64, got ${COMBAT_SIM_BOUTS.length}`,
);
const chadleyBouts = COMBAT_SIM_BOUTS.filter((b) => b.terminal === 'Chadley');
const shinraBouts = COMBAT_SIM_BOUTS.filter((b) => b.terminal === 'Shinra Manor');
check(chadleyBouts.length === 56, `Chadley VR bouts expected 56, got ${chadleyBouts.length}`);
check(shinraBouts.length === 8, `Shinra Manor VR bouts expected 8, got ${shinraBouts.length}`);
check(ARENA_BOUTS.length === 44, `ARENA_BOUTS expected 44, got ${ARENA_BOUTS.length}`);
const colosseumBouts = ARENA_BOUTS.filter((bout) => bout.venue === 'Musclehead Colosseum');
const beastBgBouts = ARENA_BOUTS.filter((bout) => bout.venue === 'Beast Battleground');
check(colosseumBouts.length === 33, `Musclehead Colosseum bouts expected 33, got ${colosseumBouts.length}`);
check(beastBgBouts.length === 11, `Beast Battleground bouts expected 11, got ${beastBgBouts.length}`);

check(
  PLAY_LOG_19_ROWS.length === 19,
  `PLAY_LOG_19_ROWS expected 19, got ${PLAY_LOG_19_ROWS.length}`,
);
check(
  ENEMY_INTEL_BESTIARY.length === 230,
  `ENEMY_INTEL_BESTIARY expected 230, got ${ENEMY_INTEL_BESTIARY.length}`,
);
for (const [i, enemy] of ENEMY_INTEL_BESTIARY.entries()) {
  check(
    enemy.intelNumber === i + 1,
    `ENEMY_INTEL_BESTIARY[${i}] expected intelNumber ${i + 1}, got ${enemy.intelNumber}`,
  );
  for (const field of ['damageAffinities', 'statusImmunities', 'pressureAndStagger', 'dropsStealMorph', 'tacticalNotes']) {
    check(typeof enemy[field] === 'string' && enemy[field].trim().length > 0, `${enemy.id}: missing ${field}`);
  }
}
check(
  ENEMY_SKILL_LIST.length === 7,
  `ENEMY_SKILL_LIST expected 7, got ${ENEMY_SKILL_LIST.length}`,
);

check(WEAPONS.length === 49, `WEAPONS expected 49, got ${WEAPONS.length}`);
assertSetEquality(new Set(Object.keys(WEAPON_DETAILS)), WEAPONS.map((w) => w.id), 'WEAPON_DETAILS parity with WEAPONS');
check(ARMOR.length === 68, `ARMOR expected 68, got ${ARMOR.length}`);
check(ACCESSORIES.length === 98, `ACCESSORIES expected 98, got ${ACCESSORIES.length}`);
check(MATERIA.length === 88, `MATERIA expected 88, got ${MATERIA.length}`);
check(
  TRANSMUTER_RECIPES.length === 110,
  `TRANSMUTER_RECIPES expected 110, got ${TRANSMUTER_RECIPES.length}`,
);
check(ITEMS.length === 109, `ITEMS expected 109, got ${ITEMS.length}`);
check(SHOPS.length === 28, `SHOPS expected 28, got ${SHOPS.length}`);

check(
  FF7RB_ACHIEVEMENTS.length === 61,
  `FF7RB_ACHIEVEMENTS expected 61, got ${FF7RB_ACHIEVEMENTS.length}`,
);
const gradeCounts = { Platinum: 0, Gold: 0, Silver: 0, Bronze: 0 };
for (const ach of FF7RB_ACHIEVEMENTS) {
  gradeCounts[ach.psGrade] = (gradeCounts[ach.psGrade] ?? 0) + 1;
}
check(
  gradeCounts.Platinum === 1 &&
    gradeCounts.Gold === 1 &&
    gradeCounts.Silver === 5 &&
    gradeCounts.Bronze === 54,
  `FF7RB_ACHIEVEMENTS grade breakdown expected 1P/1G/5S/54B, got ${gradeCounts.Platinum}P/${gradeCounts.Gold}G/${gradeCounts.Silver}S/${gradeCounts.Bronze}B`,
);

// 2. 100% unique IDs & exact set parity with ALL_TRACKABLE_IDS and VALID_WATCHPOINT_IDS
const stepIds = assertUniqueIds(STORY_WALKTHROUGH, 'STORY_WALKTHROUGH');
const jobIds = assertUniqueIds(ODD_JOBS, 'ODD_JOBS');
const protoIds = assertUniqueIds(PROTORELICS, 'PROTORELICS');
const excIds = assertUniqueIds(EXCAVATIONS, 'EXCAVATIONS');
const mogIds = assertUniqueIds(MOOGLE_EMPORIUMS, 'MOOGLE_EMPORIUMS');
const clsIds = assertUniqueIds(CLASSIFIED_INTEL, 'CLASSIFIED_INTEL');
const regionalIds = assertUniqueIds(REGIONAL_INTEL_ITEMS, 'REGIONAL_INTEL_ITEMS');
const dateIds = assertUniqueIds(CH12_DATE_COMPANIONS, 'CH12_DATE_COMPANIONS');
const troveIds = assertUniqueIds(TREASURE_TROVE_ITEMS, 'TREASURE_TROVE_ITEMS');
const pianoIds = assertUniqueIds(PIANO_SONGS, 'PIANO_SONGS');
const qbIds = assertUniqueIds(QUEENS_BLOOD_CARDS, 'QUEENS_BLOOD_CARDS');
const msIds = assertUniqueIds(WEAPON_MANUSCRIPTS, 'WEAPON_MANUSCRIPTS');
const vrIds = assertUniqueIds(chadleyBouts, 'COMBAT_SIM_BOUTS(Chadley)');
const smIds = assertUniqueIds(shinraBouts, 'COMBAT_SIM_BOUTS(Shinra Manor)');
const colosseumIds = assertUniqueIds(colosseumBouts, 'ARENA_BOUTS(Musclehead Colosseum)');
const beastBgIds = assertUniqueIds(beastBgBouts, 'ARENA_BOUTS(Beast Battleground)');
const wpnIds = assertUniqueIds(WEAPONS, 'WEAPONS');
const eiIds = assertUniqueIds(ENEMY_INTEL_BESTIARY, 'ENEMY_INTEL_BESTIARY');
const achIds = assertUniqueIds(FF7RB_ACHIEVEMENTS, 'FF7RB_ACHIEVEMENTS');
const wpIds = assertUniqueIds(CRITICAL_WATCHPOINTS, 'CRITICAL_WATCHPOINTS');

assertUniqueIds(MINIGAME_THRESHOLDS, 'MINIGAME_THRESHOLDS');
assertUniqueIds(PLAY_LOG_19_ROWS, 'PLAY_LOG_19_ROWS');
assertUniqueIds(ENEMY_SKILL_LIST, 'ENEMY_SKILL_LIST');
assertUniqueIds(ARMOR, 'ARMOR');
assertUniqueIds(ACCESSORIES, 'ACCESSORIES');
assertUniqueIds(MATERIA, 'MATERIA');
assertUniqueIds(TRANSMUTER_RECIPES, 'TRANSMUTER_RECIPES');
assertUniqueIds(ITEMS, 'ITEMS');
assertUniqueIds(SHOPS, 'SHOPS');
assertUniqueIds(AFFINITY_PILLARS, 'AFFINITY_PILLARS');
assertUniqueIds(SAVE_DATA_BONUSES, 'SAVE_DATA_BONUSES');
assertUniqueIds(PATCH_AND_STREAMLINED_NOTES, 'PATCH_AND_STREAMLINED_NOTES');

assertSetEquality(stepIds, ALL_STEP_IDS, 'ALL_STEP_IDS');
check(
  STORY_WALKTHROUGH.length === CHRONOLOGICAL_STEP_IDS.length &&
    STORY_WALKTHROUGH.every((step, idx) => step.id === CHRONOLOGICAL_STEP_IDS[idx] && step.order === idx + 1),
  'STORY_WALKTHROUGH must match CHRONOLOGICAL_STEP_IDS with sequential order 1..32',
);
assertSetEquality(jobIds, ALL_JOB_IDS, 'ALL_JOB_IDS');
assertSetEquality(protoIds, ALL_PROTO_IDS, 'ALL_PROTO_IDS');
assertSetEquality(excIds, ALL_EXC_IDS, 'ALL_EXC_IDS');
assertSetEquality(mogIds, ALL_MOOGLE_IDS, 'ALL_MOOGLE_IDS');
assertSetEquality(clsIds, ALL_CLASSIFIED_IDS, 'ALL_CLASSIFIED_IDS');
assertSetEquality(regionalIds, ALL_REGIONAL_INTEL_IDS, 'ALL_REGIONAL_INTEL_IDS');
assertSetEquality(dateIds, ALL_DATE_IDS, 'ALL_DATE_IDS');
assertSetEquality(troveIds, ALL_TROVE_IDS, 'ALL_TROVE_IDS');
assertSetEquality(pianoIds, ALL_PIANO_IDS, 'ALL_PIANO_IDS');
assertSetEquality(qbIds, ALL_QB_CARD_IDS, 'ALL_QB_CARD_IDS');
assertSetEquality(msIds, ALL_MANUSCRIPT_IDS, 'ALL_MANUSCRIPT_IDS');
assertSetEquality(vrIds, ALL_VR_IDS, 'ALL_VR_IDS');
assertSetEquality(smIds, ALL_SHINRA_SIM_IDS, 'ALL_SHINRA_SIM_IDS');
assertSetEquality(colosseumIds, ALL_COLOSSEUM_IDS, 'ALL_COLOSSEUM_IDS');
assertSetEquality(beastBgIds, ALL_BEAST_BG_IDS, 'ALL_BEAST_BG_IDS');
assertSetEquality(wpnIds, ALL_WEAPON_IDS, 'ALL_WEAPON_IDS');
assertSetEquality(eiIds, ALL_BESTIARY_IDS, 'ALL_BESTIARY_IDS');
assertSetEquality(achIds, ALL_ACHIEVEMENT_IDS, 'ALL_ACHIEVEMENT_IDS');

const explorationIds = assertUniqueIds(EXPLORATION_SITES, 'EXPLORATION_SITES');
assertSetEquality(
  new Set(EXPLORATION_SITES.filter(({ kind }) => kind === 'Chocobo Stop').map(({ id }) => id)),
  ALL_CHOCOBO_STOP_IDS,
  'Chocobo Stop checklist IDs',
);
assertSetEquality(
  new Set(EXPLORATION_SITES.filter(({ kind }) => kind === 'Cache').map(({ id }) => id)),
  ALL_CACHE_IDS,
  'Treasure Cache checklist IDs',
);
const stepsById = new Map(STORY_WALKTHROUGH.map((step) => [step.id, step]));
for (const site of EXPLORATION_SITES) {
  const step = stepsById.get(site.stepId);
  check(step?.chapter === site.chapter && step?.region === site.region, `${site.id} is not in its route chapter and region`);
  check(Boolean(site.name.trim() && site.directions.trim()), `${site.id} requires a name and directions`);
  check(site.kind === 'Cache' ? site.chests?.length > 0 : site.chests === undefined, `${site.id} chest data does not match its kind`);
}
for (const region of REGION_INTEL_SUMMARIES) {
  const sites = EXPLORATION_SITES.filter((site) => site.region === region.region);
  check(sites.filter(({ kind }) => kind === 'Chocobo Stop').length === region.chocoboStops, `${region.region} Chocobo Stop count disagrees`);
  check(sites.filter(({ kind }) => kind === 'Cache').length === region.caches, `${region.region} Cache count disagrees`);
}
check(EXPLORATION_SITES.reduce((n, site) => n + (site.chests?.length ?? 0), 0) === 113, 'Cache directory expects 113 chest locations');
check(ALL_TRACKABLE_IDS.length === 1191, `ALL_TRACKABLE_IDS expected 1191, got ${ALL_TRACKABLE_IDS.length}`);
const allCatalogTrackable = [
  ...stepIds,
  ...jobIds,
  ...protoIds,
  ...excIds,
  ...mogIds,
  ...clsIds,
  ...regionalIds,
  ...dateIds,
  ...troveIds,
  ...pianoIds,
  ...qbIds,
  ...msIds,
  ...vrIds,
  ...smIds,
  ...colosseumIds,
  ...beastBgIds,
  ...wpnIds,
  ...eiIds,
  ...achIds,
  ...explorationIds,
  ...ODD_JOBS.map(({ id }) => getPerfectJobId(id)),
  ...CHAPTER_META.map(({ chapter }) => `hard-ch-${String(chapter).padStart(2, '0')}`),
];
const allCatalogTrackableSet = new Set(allCatalogTrackable);
check(allCatalogTrackableSet.size === allCatalogTrackable.length, 'Duplicate IDs across tracked catalogs');
check(ALL_HARD_CHAPTER_IDS.length === CHAPTER_META.length, 'Hard Mode clear count does not match story chapters');
assertSetEquality(allCatalogTrackableSet, ALL_TRACKABLE_IDS, 'ALL_TRACKABLE_IDS global parity');
check(
  VALID_WATCHPOINT_IDS.length === 8,
  `VALID_WATCHPOINT_IDS expected 8, got ${VALID_WATCHPOINT_IDS.length}`,
);
assertSetEquality(wpIds, VALID_WATCHPOINT_IDS, 'VALID_WATCHPOINT_IDS parity');

// 3. 100% progressLabels coverage for all trackable IDs
for (const id of ALL_TRACKABLE_IDS) {
  const safeLabel = getProgressLabel(id, true);
  const fullLabel = getProgressLabel(id, false);
  check(
    typeof safeLabel === 'string' && safeLabel.trim().length > 0 && safeLabel !== id,
    `progressLabels missing spoiler-safe label for "${id}"`,
  );
  check(
    typeof fullLabel === 'string' && fullLabel.trim().length > 0 && fullLabel !== id,
    `progressLabels missing full label for "${id}"`,
  );
}

// 4. 100% inline walkthrough coverage across STORY_WALKTHROUGH
const linkSpec = [
  { prop: 'linkedJobIds', validSet: jobIds, label: 'Odd Jobs (job)' },
  { prop: 'linkedProtoIds', validSet: protoIds, label: 'Protorelics (proto)' },
  { prop: 'linkedExcIds', validSet: excIds, label: 'Excavations (exc)' },
  { prop: 'linkedMoogleIds', validSet: mogIds, label: 'Moogle Emporiums (mog)' },
  { prop: 'linkedClassifiedIds', validSet: clsIds, label: 'Classified Intel (cls)' },
  { prop: 'linkedRegionalIntelIds', validSet: regionalIds, label: 'Regional Intel' },
  { prop: 'linkedDateIds', validSet: dateIds, label: 'Chapter 12 Dates (date)' },
  { prop: 'linkedTroveIds', validSet: troveIds, label: 'Treasure Trove (trove)' },
  { prop: 'linkedPianoIds', validSet: pianoIds, label: 'Piano Songs (piano)' },
  { prop: 'linkedQbCardIds', validSet: qbIds, label: "Queen's Blood Cards (qb)" },
  { prop: 'linkedManuscriptIds', validSet: msIds, label: 'Manuscripts (ms)' },
  { prop: 'linkedVrIds', validSet: vrIds, label: 'Chadley VR (vr)' },
  { prop: 'linkedShinraSimIds', validSet: smIds, label: 'Shinra Manor VR (sm)' },
  { prop: 'linkedColosseumIds', validSet: colosseumIds, label: 'Musclehead Colosseum (col)' },
  { prop: 'linkedBeastBgIds', validSet: beastBgIds, label: 'Beast Battleground (bb)' },
  { prop: 'linkedWeaponIds', validSet: wpnIds, label: 'Weapons (wpn)' },
  { prop: 'linkedBestiaryIds', validSet: eiIds, label: 'Enemy Intel (ei)' },
  { prop: 'linkedAchievementIds', validSet: achIds, label: 'Achievements (ach)' },
];

for (const step of STORY_WALKTHROUGH) {
  check(
    Number.isInteger(step.chapter) && step.chapter >= 1 && step.chapter <= 14,
    `STORY_WALKTHROUGH[${step.id}] invalid chapter ${step.chapter}`,
  );
}

assertSetEquality(
  new Set(STORY_WALKTHROUGH.flatMap((step) => Object.keys(step).filter((key) => /^linked.+Ids$/.test(key)))),
  linkSpec.map(({ prop }) => prop),
  'Audited walkthrough checklist fields',
);

for (const { prop, validSet, label } of linkSpec) {
  const covered = new Set();
  for (const step of STORY_WALKTHROUGH) {
    const refs = step[prop] ?? [];
    for (const refId of refs) {
      check(
        validSet.has(refId),
        `STORY_WALKTHROUGH[${step.id}].${prop} references nonexistent ID "${refId}"`,
      );
      covered.add(refId);
    }
  }
  assertSetEquality(covered, validSet, `STORY_WALKTHROUGH inline coverage for ${label}`);
}

// 5. Every source on a catalog card must resolve to the canonical Bestiary row.
const bestiaryById = new Map(ENEMY_INTEL_BESTIARY.map((e) => [e.id, e]));
const lootCatalog = [...ITEMS, ...ACCESSORIES];
const referencedEnemyNames = new Set();
for (const entry of [...lootCatalog, ...TRANSMUTER_RECIPES]) {
  const sources = entry.bestiarySources ?? [];
  check(new Set(sources).size === sources.length, `Duplicate enemy sources on ${entry.id}`);
  for (const name of sources) referencedEnemyNames.add(name);
}

const lookupKeys = new Set(Object.keys(BESTIARY_DROP_LOOKUP));
assertSetEquality(
  lookupKeys,
  referencedEnemyNames,
  'BESTIARY_DROP_LOOKUP keys vs item, accessory, and recipe sources',
);

for (const [key, target] of Object.entries(BESTIARY_DROP_LOOKUP)) {
  check(target.name === key, `BESTIARY_DROP_LOOKUP["${key}"].name ("${target.name}") !== key`);
  const enemy = bestiaryById.get(target.id);
  check(Boolean(enemy), `BESTIARY_DROP_LOOKUP["${key}"] references unknown enemy id "${target.id}"`);
  if (enemy) {
    check(
      enemy.name === target.name,
      `BESTIARY_DROP_LOOKUP["${key}"].name !== ENEMY_INTEL_BESTIARY[${enemy.id}].name ("${enemy.name}")`,
    );
    check(
      enemy.bucket === target.bucket,
      `BESTIARY_DROP_LOOKUP["${key}"].bucket ("${target.bucket}") !== ENEMY_INTEL_BESTIARY[${enemy.id}].bucket ("${enemy.bucket}")`,
    );
    check(
      (enemy.spoilerSafeName ?? undefined) === (target.spoilerSafeName ?? undefined),
      `BESTIARY_DROP_LOOKUP["${key}"].spoilerSafeName mismatch with ENEMY_INTEL_BESTIARY[${enemy.id}]`,
    );
  }
}

// 6. Zero placeholder shop pricing
const PLACEHOLDER_PRICE_RE = /\b(tbd|todo|varies|various|n\/a|unknown|placeholder|\?\?\?)\b/i;
for (const shop of SHOPS) {
  check(Array.isArray(shop.stock) && shop.stock.length > 0, `SHOPS[${shop.id}] has empty stock`);
  for (let i = 0; i < shop.stock.length; i += 1) {
    const row = shop.stock[i];
    check(
      typeof row.item === 'string' && row.item.trim().length > 0,
      `SHOPS[${shop.id}].stock[${i}] empty item`,
    );
    check(
      typeof row.price === 'string' &&
        row.price.trim().length > 0 &&
        /\d/.test(row.price) &&
        !PLACEHOLDER_PRICE_RE.test(row.price),
      `SHOPS[${shop.id}].stock[${i}] placeholder or non-numeric price: "${row.price}"`,
    );
  }
}

// 6.1 Every ITEMS[].shopSources entry must resolve to a SHOPS[].name using ArsenalTransmuterView's exact rule
const SHOP_NAMES = SHOPS.map((shop) => shop.name);
for (const item of ITEMS) {
  for (const source of item.shopSources ?? []) {
    const matched = SHOP_NAMES.some(
      (shopName) => source === shopName || source.startsWith(`${shopName} (`),
    );
    check(
      matched,
      `ITEMS[${item.id}] (${item.name}).shopSources entry "${source}" does not match any SHOPS[].name`,
    );
  }
}

// 6a. Complete catalog closure: every recipe ingredient and every Bestiary drop/steal/morph item
//     must resolve to an entry in ITEMS, ARMOR, ACCESSORIES, WEAPONS, or MATERIA.
const ALL_CATALOG_ITEM_NAMES = new Set(
  [...ITEMS, ...ARMOR, ...ACCESSORIES, ...WEAPONS, ...MATERIA].map((entry) =>
    entry.name.toLowerCase(),
  ),
);

for (const rec of TRANSMUTER_RECIPES) {
  for (const part of rec.materials.split(',')) {
    const ing = part
      .trim()
      .replace(/\s*[×x]\s*\d+(?:\s*\(\d+\))?$/i, '')
      .trim();
    check(
      Boolean(ing) && ALL_CATALOG_ITEM_NAMES.has(ing.toLowerCase()),
      `TRANSMUTER_RECIPES[${rec.id}] (${rec.name}) references unknown ingredient "${ing}"`,
    );
  }
}

const lootCatalogByName = new Map(lootCatalog.map((entry) => [entry.name.toLowerCase(), entry]));
const enemyNamesByLootId = new Map();
// These quest chest and Hard Mode rewards are not part of the regular Assess loot table.
const supplementalLoot = new Map([
  ['itm-41', 'Quetzalcoatl'], ['itm-42', 'Mindflayer'], ['itm-43', 'Tonberry King'],
  ['itm-44', 'Great Malboro'], ['itm-45', 'Jabberwock'], ['itm-46', 'King Zu'],
  ['itm-47', 'Ogre Raider'], ['itm-49', 'Brineborn Demon'], ['itm-50', 'Hueyacoatl'], ['itm-51', 'Sea Dragon'],
]);
for (const foe of ENEMY_INTEL_BESTIARY) {
  if (foe.dropsStealMorph === 'None') continue;
  for (const part of foe.dropsStealMorph.split('·')) {
    const match = /^(?:Drop|Rare|Steal|Morph):\s*(.+)$/.exec(part.trim());
    check(Boolean(match), `${foe.id} has malformed loot: "${part}"`);
    if (!match) continue;
    const loot = match[1].trim();
    const entry = lootCatalogByName.get(loot.toLowerCase());
    check(Boolean(entry), `${foe.id} (${foe.name}) has no source card for loot "${loot}"`);
    if (!entry) continue;
    let sources = enemyNamesByLootId.get(entry.id);
    if (!sources) enemyNamesByLootId.set(entry.id, sources = new Set());
    sources.add(foe.name);
  }
}
for (const entry of lootCatalog) {
  const sources = enemyNamesByLootId.get(entry.id) ?? new Set();
  const extra = supplementalLoot.get(entry.id);
  if (extra) sources.add(extra);
  assertSetEquality(new Set(entry.bestiarySources), sources, `${entry.id} ${entry.name}: enemy loot pairs`);
}

// 6a.2 Validate optional read-only walkthrough ref*Ids, inlineShops, bossQuickCards & preCutoffGate
const materiaIds = new Set(MATERIA.map((m) => m.id));
const armorIds = new Set(ARMOR.map((a) => a.id));
const accessoryIds = new Set(ACCESSORIES.map((a) => a.id));
const itemIds = new Set(ITEMS.map((it) => it.id));
const allRefCatalogIds = new Set([...materiaIds, ...armorIds, ...accessoryIds, ...itemIds]);
const shopIdSet = new Set(SHOPS.map((s) => s.id));
const coveredInlineShopIds = new Set();
const seenGatePickupIds = new Set();
const allTrackableSet = new Set(ALL_TRACKABLE_IDS);
for (const step of STORY_WALKTHROUGH) {
  for (const id of step.refMateriaIds ?? []) {
    check(materiaIds.has(id), `STORY_WALKTHROUGH[${step.id}].refMateriaIds unknown Materia "${id}"`);
  }
  for (const id of step.refArmorIds ?? []) {
    check(armorIds.has(id), `STORY_WALKTHROUGH[${step.id}].refArmorIds unknown Armor "${id}"`);
  }
  for (const id of step.refAccessoryIds ?? []) {
    check(accessoryIds.has(id), `STORY_WALKTHROUGH[${step.id}].refAccessoryIds unknown Accessory "${id}"`);
  }
  for (const shopUnlock of step.inlineShops ?? []) {
    check(
      shopIdSet.has(shopUnlock.shopId),
      `STORY_WALKTHROUGH[${step.id}].inlineShops unknown shopId "${shopUnlock.shopId}"`,
    );
    coveredInlineShopIds.add(shopUnlock.shopId);
  }
  for (const bossCard of step.bossQuickCards ?? []) {
    check(
      bestiaryById.has(bossCard.bestiaryId),
      `STORY_WALKTHROUGH[${step.id}].bossQuickCards unknown bestiaryId "${bossCard.bestiaryId}"`,
    );
  }
  for (const gateId of step.preCutoffGate?.trackedCheckIds ?? []) {
    check(
      allTrackableSet.has(gateId),
      `STORY_WALKTHROUGH[${step.id}].preCutoffGate unknown trackedCheckId "${gateId}"`,
    );
  }
  for (const pickup of step.preCutoffGate?.routePickups ?? []) {
    check(
      /^[a-z0-9][a-z0-9_:-]{0,63}$/.test(pickup.id) && !seenGatePickupIds.has(pickup.id),
      `STORY_WALKTHROUGH[${step.id}].preCutoffGate invalid or duplicate routePickup id "${pickup.id}"`,
    );
    seenGatePickupIds.add(pickup.id);
    if (pickup.catalogId) {
      check(
        allRefCatalogIds.has(pickup.catalogId),
        `STORY_WALKTHROUGH[${step.id}].preCutoffGate routePickup "${pickup.id}" references unknown catalogId "${pickup.catalogId}"`,
      );
    }
  }
}
assertSetEquality(
  coveredInlineShopIds,
  shopIdSet,
  'STORY_WALKTHROUGH inlineShops coverage across all SHOPS',
);

// 6b. Bestiary tacticalNotes must never claim an elemental weakness absent from damageAffinities
const ELEMENT_NAMES = ['Fire', 'Ice', 'Lightning', 'Wind'];
for (const foe of ENEMY_INTEL_BESTIARY) {
  const affWeakMatch = foe.damageAffinities.match(/Weak:\s*([^·]+)/i);
  const structWeaks = affWeakMatch
    ? ELEMENT_NAMES.filter((el) => new RegExp(`\\b${el}\\b`, 'i').test(affWeakMatch[1]))
    : [];
  const tactWeakMatch = foe.tacticalNotes.match(
    /Weak(?:ness)?(?:\s+to)?\s+([A-Za-z,/\s&]+?)(?:\band\s+(?:resists?|absorbs?|immune|heavily)\b|[;,.—–]|$)/i,
  );
  if (tactWeakMatch) {
    const tactWeaks = ELEMENT_NAMES.filter((el) =>
      new RegExp(`\\b${el}\\b`, 'i').test(tactWeakMatch[1]),
    );
    const missing = tactWeaks.filter((el) => !structWeaks.includes(el));
    check(
      missing.length === 0,
      `ENEMY_INTEL_BESTIARY[${foe.id}] (${foe.name}) tacticalNotes claims Weak to ${missing.join('/')} but damageAffinities is "${foe.damageAffinities}"`,
    );
  }
}

// 7. Static hygiene scans across src/, index.html, public/
const srcFiles = walkFiles(path.join(ROOT, 'src'), ['.ts', '.tsx', '.css']);
const publicFiles = walkFiles(path.join(ROOT, 'public'), ['.js', '.html', '.css']);
const indexHtml = path.join(ROOT, 'index.html');
const allStaticFiles = [...srcFiles, ...publicFiles, ...(fs.existsSync(indexHtml) ? [indexHtml] : [])];

for (const file of allStaticFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const raw = fs.readFileSync(file, 'utf8');
  const isCss = file.endsWith('.css');
  const isHtml = file.endsWith('.html');
  const cleaned = isHtml ? raw.replace(/<!--[\s\S]*?-->/g, '') : stripComments(raw, isCss);

  if (!isCss) {
    check(!/\bstyle\s*=\s*[{"']/.test(cleaned), `Inline style= detected in ${rel}`);
  }
  check(!/backdrop-blur|backdrop-filter/i.test(cleaned), `backdrop-blur/backdrop-filter detected in ${rel}`);
  check(!/\bdangerouslySetInnerHTML\b/.test(cleaned), `dangerouslySetInnerHTML detected in ${rel}`);
  check(!/\binnerHTML\b/.test(cleaned), `innerHTML detected in ${rel}`);
  check(!/AIza[0-9A-Za-z_-]{5,}|\bAIza\b/.test(raw), `Hardcoded AIza key detected in ${rel}`);
}

// 8. Zero banned developer jargon in src/data/* player-facing content (preserving canonical Slug-Ray!)
const BANNED_JARGON_RE =
  /\b(?:firebase|firestore|localstorage|json|uid|schema|regex|tbd|todo|placeholder)\b|\bslug\b(?!-ray\b)|lorem\s+ipsum/i;

const exportedDataRoots = {
  CHAPTER_META,
  CRITICAL_WATCHPOINTS,
  STORY_WALKTHROUGH,
  EXPLORATION_SITES,
  REGION_INTEL_SUMMARIES,
  ODD_JOBS,
  PROTORELICS,
  EXCAVATIONS,
  MOOGLE_EMPORIUMS,
  CLASSIFIED_INTEL,
  AFFINITY_PILLARS,
  DATE_AND_LOVELESS_RULES,
  REGIONAL_INTEL_ITEMS,
  CH12_DATE_COMPANIONS,
  TREASURE_TROVE_ITEMS,
  PIANO_SONGS,
  MINIGAME_THRESHOLDS,
  QUEENS_BLOOD_CARDS,
  QUEENS_BLOOD_SUMMARY,
  WEAPON_MANUSCRIPTS,
  PROGRESSION_CAPS,
  COMBAT_SIM_BOUTS,
  ARENA_BOUTS,
  PLAY_LOG_19_ROWS,
  ENEMY_INTEL_BESTIARY,
  ENEMY_SKILL_LIST,
  BESTIARY_DROP_LOOKUP,
  WEAPONS,
  WEAPON_DETAILS,
  ARMOR,
  ACCESSORIES,
  MATERIA,
  TRANSMUTER_RECIPES,
  ITEMS,
  SHOPS,
  FF7RB_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
  SAVE_DATA_BONUSES,
  PATCH_AND_STREAMLINED_NOTES,
};

const dataStrings = [];
collectStrings(exportedDataRoots, 'data', dataStrings);
for (const [loc, str] of dataStrings) {
  const m = str.match(BANNED_JARGON_RE);
  check(!m, `Banned developer jargon "${m?.[0]}" in ${loc}: "${str.slice(0, 100)}"`);
}

// 9. Zero runtime imports in progressIds.ts, chapterMeta.ts, bestiaryDropLookup.ts,
//    and zero catalog imports in entryBodies.tsx
const zeroImportFiles = [
  'src/data/progressIds.ts',
  'src/data/chapterMeta.ts',
  'src/data/bestiaryDropLookup.ts',
];
for (const rel of zeroImportFiles) {
  const src = stripCodeOnlyComments(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  const hasRuntimeImport =
    /^\s*import\s+(?!type\b)/m.test(src) ||
    /^\s*export\s+(?!type\b)[\s\S]*?\bfrom\s+['"]/m.test(src) ||
    /\bimport\s*\(/.test(src) ||
    /\brequire\s*\(/.test(src);
  check(!hasRuntimeImport, `${rel} must have ZERO runtime imports`);
}

const entryBodiesRel = 'src/components/views/entryBodies.tsx';
const entryBodiesSrc = stripCodeOnlyComments(
  fs.readFileSync(path.join(ROOT, entryBodiesRel), 'utf8'),
);
const hasCatalogImport =
  /^\s*import\s+(?!type\b)[\s\S]*?from\s+['"][^'"]*\/data\//m.test(entryBodiesSrc) ||
  /\bimport\s*\(\s*['"][^'"]*\/data\//.test(entryBodiesSrc);
check(!hasCatalogImport, `${entryBodiesRel} must have ZERO runtime catalog imports from data/`);

if (failures.length > 0) {
  console.error(`\n[audit:data] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:data] PASS — ${ALL_TRACKABLE_IDS.length} labeled trackable IDs; all ${linkSpec.length} walkthrough checklists cover their full catalogs; 169 World Intel, 6 Dates, 145 Cards, 108 Sim & Arena Bouts, 230 Bestiary dossiers, 68 Armor, 98 Accessories, 110 Transmuter Recipes, 109 Items & Materials, 28 Shops (100% inline shop, ingredient & loot closure); zero hygiene/jargon/import violations.`,
);
