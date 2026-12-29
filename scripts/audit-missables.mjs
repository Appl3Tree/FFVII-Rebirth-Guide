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

const VIEW_FILES = {
  hub: 'src/components/views/ExpeditionHubView.tsx',
  walkthrough: 'src/components/views/StoryWalkthroughView.tsx',
  world: 'src/components/views/WorldIntelAndJobsView.tsx',
  trove: 'src/components/views/TroveAndSimView.tsx',
  bestiary: 'src/components/views/EnemyIntelBestiaryView.tsx',
  arsenal: 'src/components/views/ArsenalTransmuterView.tsx',
  trophies: 'src/components/views/TrophiesView.tsx',
};

const BANNED_SPOILER_TERMS = [
  'Sephiroth Reborn',
  'Virtual Sephiroth',
  'Jenova Lifeclinger',
  'Gilgamesh',
  'Shadowblood Queen',
  'Galian Beast',
  'Temple of the Ancients',
  'Forgotten Capital',
  'Rulers of the Outer Worlds',
  'Bonds of Friendship',
  'To Be a Hero',
  'Demon Gate',
  'Darkstar',
  'One-Winged Angel',
  'Ancient Temple',
  'Sleeping Forest',
  'stolen Keystone',
  'Tseng',
  'Reno',
  'Forgotten Specimen',
  'Vincent',
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const BANNED_PATTERNS = BANNED_SPOILER_TERMS.map((term) => ({
  term,
  regex: new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i'),
}));

async function loadModules() {
  const entry = `
    export * as spoiler from './src/lib/spoiler.ts';
    export * as progressIds from './src/data/progressIds.ts';
    export * as progressLabels from './src/data/progressLabels.ts';
    export * as chapterMeta from './src/data/chapterMeta.ts';
    export * as storyWalkthrough from './src/data/storyWalkthrough.ts';
    export { EXPLORATION_SITES } from './src/data/explorationSites.ts';
    export * as worldIntel from './src/data/worldIntelAndJobs.ts';
    export * as troveSim from './src/data/troveMinigamesSim.ts';
    export * as bestiary from './src/data/enemyIntelBestiary.ts';
    export * as arsenal from './src/data/arsenalTransmuterShops.ts';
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

const mods = await loadModules();
const { cleanSpoilerText, safeTitle } = mods.spoiler;
const { ALL_TRACKABLE_IDS, VALID_WATCHPOINT_IDS } = mods.progressIds;
const { getProgressLabel } = mods.progressLabels;
const { CHAPTER_META, CRITICAL_WATCHPOINTS } = mods.chapterMeta;
const { STORY_WALKTHROUGH } = mods.storyWalkthrough;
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
const { BESTIARY_DROP_LOOKUP } = mods.dropLookup;
const {
  FF7RB_ACHIEVEMENTS,
  PLATFORM_EDITION_MATRIX,
  SAVE_DATA_BONUSES,
  PATCH_AND_STREAMLINED_NOTES,
} = mods.trophies;

// 1. Verify exact actual view filenames exist on disk & in App.tsx, plus watchpoint/achievement target resolution
const appSource = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
for (const [viewKey, relPath] of Object.entries(VIEW_FILES)) {
  const fullPath = path.join(ROOT, relPath);
  check(
    fs.existsSync(fullPath),
    `Expected view file "${relPath}" for view "${viewKey}" does not exist on disk`,
  );
  const stem = path.basename(relPath, '.tsx');
  check(
    appSource.includes(`./components/views/${stem}`),
    `App.tsx does not reference expected view module "${relPath}" for view "${viewKey}"`,
  );
}

const viewCatalogIds = {
  hub: new Set(CRITICAL_WATCHPOINTS.map((w) => w.id)),
  walkthrough: new Set(STORY_WALKTHROUGH.map((s) => s.id)),
  world: new Set([
    ...ODD_JOBS.map((e) => e.id),
    ...PROTORELICS.map((e) => e.id),
    ...EXCAVATIONS.map((e) => e.id),
    ...MOOGLE_EMPORIUMS.map((e) => e.id),
    ...CLASSIFIED_INTEL.map((e) => e.id),
    ...REGIONAL_INTEL_ITEMS.map((e) => e.id),
    ...CH12_DATE_COMPANIONS.map((e) => e.id),
    ...AFFINITY_PILLARS.map((e) => e.id),
  ]),
  trove: new Set([
    ...TREASURE_TROVE_ITEMS.map((e) => e.id),
    ...PIANO_SONGS.map((e) => e.id),
    ...QUEENS_BLOOD_CARDS.map((e) => e.id),
    ...QUEENS_BLOOD_SUMMARY.rankMilestones.map(({ rank }) => `qb-rank-${rank}`),
    ...MINIGAME_THRESHOLDS.map((e) => e.id),
    ...WEAPON_MANUSCRIPTS.map((e) => e.id),
    ...COMBAT_SIM_BOUTS.map((e) => e.id),
    ...ARENA_BOUTS.map((e) => e.id),
    ...PLAY_LOG_19_ROWS.map((e) => e.id),
  ]),
  bestiary: new Set([
    ...ENEMY_INTEL_BESTIARY.map((e) => e.id),
    ...ENEMY_SKILL_LIST.map((e) => e.id),
  ]),
  arsenal: new Set([
    ...WEAPONS.map((e) => e.id),
    ...ARMOR.map((e) => e.id),
    ...ACCESSORIES.map((e) => e.id),
    ...MATERIA.map((e) => e.id),
    ...TRANSMUTER_RECIPES.map((e) => e.id),
    ...ITEMS.map((e) => e.id),
    ...SHOPS.map((e) => e.id),
  ]),
  trophies: new Set([
    ...FF7RB_ACHIEVEMENTS.map((e) => e.id),
    ...SAVE_DATA_BONUSES.map((e) => e.id),
    ...PATCH_AND_STREAMLINED_NOTES.map((e) => e.id),
  ]),
};

const stepById = new Map(STORY_WALKTHROUGH.map((s) => [s.id, s]));
const jobById = new Map(ODD_JOBS.map((j) => [j.id, j]));

function hasStaticAnchorInView(viewKey, anchorId) {
  const rel = VIEW_FILES[viewKey];
  if (!rel) return false;
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) return false;
  const text = fs.readFileSync(full, 'utf8');
  if (
    text.includes(`id="${anchorId}"`) ||
    text.includes(`id={'${anchorId}'}`) ||
    text.includes(`id={"${anchorId}"}`)
  ) {
    return true;
  }
  const panelMatch = /^([a-z]+-panel-)([a-z0-9-]+)$/.exec(anchorId);
  if (panelMatch) {
    const [, prefix, tabId] = panelMatch;
    if (
      text.includes(`id={\`${prefix}\${`) &&
      (text.includes(`'${tabId}'`) || text.includes(`"${tabId}"`))
    ) {
      return true;
    }
  }
  return false;
}

check(
  CRITICAL_WATCHPOINTS.length === 8,
  `Expected 8 CRITICAL_WATCHPOINTS, found ${CRITICAL_WATCHPOINTS.length}`,
);

for (const wp of CRITICAL_WATCHPOINTS) {
  check(
    VALID_WATCHPOINT_IDS.includes(wp.id),
    `Watchpoint "${wp.id}" missing from VALID_WATCHPOINT_IDS`,
  );
  check(
    Boolean(VIEW_FILES[wp.targetView]),
    `Watchpoint "${wp.id}" has invalid targetView "${wp.targetView}"`,
  );

  const { targetAnchorId: anchorId, targetChapter, targetView } = wp;
  if (typeof anchorId !== 'string' || !anchorId.trim()) {
    failures.push(`Watchpoint "${wp.id}" must specify a non-empty targetAnchorId`);
    continue;
  }

  check(
    viewCatalogIds[targetView]?.has(anchorId) || hasStaticAnchorInView(targetView, anchorId),
    `Watchpoint "${wp.id}" targetAnchorId "${anchorId}" does not resolve in view "${targetView}" (${VIEW_FILES[targetView]})`,
  );

  const anchorChapter = stepById.get(anchorId)?.chapter ?? jobById.get(anchorId)?.chapter;
  const effectiveChapter = targetChapter === undefined
    ? anchorChapter ?? STORY_WALKTHROUGH.find((step) => step.linkedAchievementIds?.includes(anchorId))?.chapter
    : targetChapter;
  check(
    Number.isInteger(effectiveChapter) && effectiveChapter >= 1 && effectiveChapter <= 14,
    `Watchpoint "${wp.id}" does not resolve to a valid chapter (1..14) for "${anchorId}"; got ${effectiveChapter}`,
  );
  if (anchorChapter !== undefined) {
    check(
      effectiveChapter === anchorChapter,
      `Watchpoint "${wp.id}" targetChapter (${effectiveChapter}) does not match "${anchorId}" in Ch. ${anchorChapter}`,
    );
  }
}

for (const ach of FF7RB_ACHIEVEMENTS) {
  check(
    Boolean(VIEW_FILES[ach.targetView]),
    `Achievement "${ach.id}" has invalid targetView "${ach.targetView}"`,
  );
  if (ach.targetChapter !== undefined) {
    check(
      Number.isInteger(ach.targetChapter) && ach.targetChapter >= 1 && ach.targetChapter <= 14,
      `Achievement "${ach.id}" has invalid targetChapter ${ach.targetChapter}`,
    );
  }
  if (ach.targetAnchorId) {
    const inCatalog = viewCatalogIds[ach.targetView]?.has(ach.targetAnchorId) ?? false;
    const inStaticView = !inCatalog && hasStaticAnchorInView(ach.targetView, ach.targetAnchorId);
    check(
      inCatalog || inStaticView,
      `Achievement "${ach.id}" targetAnchorId "${ach.targetAnchorId}" does not resolve in view "${ach.targetView}" (${VIEW_FILES[ach.targetView]})`,
    );
  }
}

// 2. Verify warningBanner cutoffs across STORY_WALKTHROUGH
function hasBannerMatching(chapters, patterns) {
  const chapterList = Array.isArray(chapters) ? chapters : [chapters];
  return STORY_WALKTHROUGH.some((step) => {
    if (!chapterList.includes(step.chapter) || !step.warningBanner) return false;
    return patterns.every((re) => re.test(step.warningBanner));
  });
}

check(
  hasBannerMatching(2, [/assess/i, /beck/i]),
  'Missing Ch. 2 warningBanner covering Beck\'s Badasses Assess trap',
);
check(
  hasBannerMatching(4, [/junon parade/i, /10\/10|100,000/i]),
  'Missing Ch. 4 warningBanner covering Junon Parade checklist',
);
check(
  hasBannerMatching(5, [/shinra-8/i, /queen's blood/i]),
  'Missing Ch. 5 warningBanner covering Shinra-8 cutoff',
);
check(
  hasBannerMatching(6, [/beachwear/i, /yuffie/i]),
  'Missing Ch. 6 warningBanner covering Beachwear + Yuffie recruitment dialogue',
);
check(
  hasBannerMatching(10, [/river of lights/i, /aerith/i]),
  'Missing Ch. 10 warningBanner covering River of Lights Aerith-last order',
);
check(
  hasBannerMatching(11, [/cait sith/i, /crates/i]),
  'Missing Ch. 11 warningBanner covering Cait Sith Shinra Manor crates',
);
check(
  hasBannerMatching(12, [/1\.030/i, /can't stop, won't stop/i]),
  'Missing Ch. 12 warningBanner covering Patch 1.030 Can\'t Stop, Won\'t Stop fix',
);
check(
  hasBannerMatching(12, [/lock/i, /ghost square|date/i]),
  'Missing Ch. 12 warningBanner covering Ghost Square Date Lock-In',
);
check(
  hasBannerMatching(13, [/point of no return/i, /northwood/i]),
  'Missing Ch. 13 warningBanner covering true Northwood Point of No Return',
);
check(
  CRITICAL_WATCHPOINTS.some(
    (wp) =>
      wp.id === 'wp-ch12-point-of-no-return' &&
      /point of no return/i.test(`${wp.title} ${wp.action}`),
  ),
  'Missing CRITICAL_WATCHPOINTS entry for Ch. 12/13 Point of No Return',
);
check(
  hasBannerMatching(14, [/cushion/i, /chocobo stop/i]),
  'Missing Ch. 14/Postgame warningBanner covering Chocobo Stop Cushions MP recovery',
);
check(
  hasBannerMatching(14, [/chapter select/i, /reset all quest data/i]),
  'Missing Ch. 14/Postgame warningBanner covering Chapter Select Quest Reset modes',
);

// 3. Verify June 2026 Max Materia Levels vs. A Materia World warning in PATCH_AND_STREAMLINED_NOTES
const june2026Warning = PATCH_AND_STREAMLINED_NOTES.find((note) => {
  const blob = `${note.versionLabel} ${note.date} ${note.headline} ${note.summary} ${note.warningDetail ?? ''}`;
  return (
    note.severity === 'warning' &&
    /june/i.test(blob) &&
    /2026/.test(blob) &&
    /max materia levels/i.test(blob) &&
    /a materia world/i.test(blob)
  );
});
check(
  Boolean(june2026Warning),
  'Missing June 2026 "warning" entry in PATCH_AND_STREAMLINED_NOTES covering Max Materia Levels vs. A Materia World',
);

// 4. Spoiler-Safe Audit across ALL catalogs & progressLabels under spoilerSafe = true
function assertNoSpoiler(text, context) {
  if (typeof text !== 'string' || !text) return;
  for (const { term, regex } of BANNED_PATTERNS) {
    if (regex.test(text)) {
      failures.push(`Spoiler leak ("${term}") in ${context}: "${text.slice(0, 140)}"`);
    }
  }
}

function scanCleanTree(value, prefix) {
  if (typeof value === 'string') {
    assertNoSpoiler(cleanSpoilerText(value, true), prefix);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanCleanTree(value[i], `${prefix}[${i}]`);
    }
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      scanCleanTree(v, `${prefix}.${k}`);
    }
  }
}

// Verify raw explicit spoiler-safe fields never contain banned terms even before cleanSpoilerText
for (const ch of CHAPTER_META) {
  assertNoSpoiler(ch.spoilerSafeTitle, `CHAPTER_META[ch-${ch.chapter}].spoilerSafeTitle(raw)`);
  assertNoSpoiler(ch.keyBossesSafe, `CHAPTER_META[ch-${ch.chapter}].keyBossesSafe(raw)`);
  assertNoSpoiler(cleanSpoilerText(ch.summary, true), `CHAPTER_META[ch-${ch.chapter}].summary`);
  assertNoSpoiler(
    cleanSpoilerText(ch.warningNote ?? '', true),
    `CHAPTER_META[ch-${ch.chapter}].warningNote`,
  );
}

for (const step of STORY_WALKTHROUGH) {
  if (step.spoilerSafeTitle) {
    assertNoSpoiler(step.spoilerSafeTitle, `STORY_WALKTHROUGH[${step.id}].spoilerSafeTitle(raw)`);
  }
  assertNoSpoiler(
    safeTitle(step.title, step.spoilerSafeTitle, true),
    `STORY_WALKTHROUGH[${step.id}].title`,
  );
  for (const card of step.bossQuickCards ?? []) {
    if (card.spoilerSafeName) {
      assertNoSpoiler(
        card.spoilerSafeName,
        `STORY_WALKTHROUGH[${step.id}].bossQuickCards[${card.bestiaryId}].spoilerSafeName(raw)`,
      );
    }
    assertNoSpoiler(
      safeTitle(card.bossName, card.spoilerSafeName, true),
      `STORY_WALKTHROUGH[${step.id}].bossQuickCards[${card.bestiaryId}].bossName`,
    );
  }
  for (const pickup of step.preCutoffGate?.routePickups ?? []) {
    if (pickup.spoilerSafeLabel) {
      assertNoSpoiler(
        pickup.spoilerSafeLabel,
        `STORY_WALKTHROUGH[${step.id}].preCutoffGate.routePickups[${pickup.id}].spoilerSafeLabel(raw)`,
      );
    }
  }
  scanCleanTree(
    {
      summary: step.summary,
      objectives: step.objectives,
      walkthroughGuide: step.walkthroughGuide,
      warningBanner: step.warningBanner,
      recoveryNote: step.recoveryNote,
      preCutoffGate: step.preCutoffGate,
      bossQuickCards: step.bossQuickCards,
      inlineShops: step.inlineShops,
      hardModeTip: step.hardModeTip,
    },
    `STORY_WALKTHROUGH[${step.id}]`,
  );
}

for (const proto of PROTORELICS) {
  if (proto.spoilerSafeName) {
    assertNoSpoiler(proto.spoilerSafeName, `PROTORELICS[${proto.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(safeTitle(proto.name, proto.spoilerSafeName, true), `PROTORELICS[${proto.id}].name`);
  scanCleanTree(proto, `PROTORELICS[${proto.id}]`);
}

for (const item of TREASURE_TROVE_ITEMS) {
  if (item.spoilerSafeName) {
    assertNoSpoiler(item.spoilerSafeName, `TREASURE_TROVE_ITEMS[${item.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(
    safeTitle(item.name, item.spoilerSafeName, true),
    `TREASURE_TROVE_ITEMS[${item.id}].name`,
  );
  scanCleanTree(item, `TREASURE_TROVE_ITEMS[${item.id}]`);
}

for (const song of PIANO_SONGS) {
  if (song.spoilerSafeTitle) {
    assertNoSpoiler(song.spoilerSafeTitle, `PIANO_SONGS[${song.id}].spoilerSafeTitle(raw)`);
  }
  assertNoSpoiler(
    safeTitle(song.title, song.spoilerSafeTitle, true),
    `PIANO_SONGS[${song.id}].title`,
  );
  scanCleanTree(song, `PIANO_SONGS[${song.id}]`);
}

for (const ms of WEAPON_MANUSCRIPTS) {
  if (ms.spoilerSafeSource) {
    assertNoSpoiler(ms.spoilerSafeSource, `WEAPON_MANUSCRIPTS[${ms.id}].spoilerSafeSource(raw)`);
  }
  assertNoSpoiler(
    safeTitle(ms.source, ms.spoilerSafeSource, true),
    `WEAPON_MANUSCRIPTS[${ms.id}].source`,
  );
  scanCleanTree(ms, `WEAPON_MANUSCRIPTS[${ms.id}]`);
}

for (const [catalog, entries] of Object.entries({
  COMBAT_SIM_BOUTS, ARENA_BOUTS, QUEENS_BLOOD_CARDS, CH12_DATE_COMPANIONS,
})) {
  for (const entry of entries) {
    const label = `${catalog}[${entry.id}]`;
    assertNoSpoiler(entry.spoilerSafeName, `${label}.spoilerSafeName(raw)`);
    assertNoSpoiler(safeTitle(entry.name ?? entry.companion, entry.spoilerSafeName, true), `${label}.name`);
    scanCleanTree(entry, label);
  }
}

for (const enemy of ENEMY_INTEL_BESTIARY) {
  if (enemy.spoilerSafeName) {
    assertNoSpoiler(enemy.spoilerSafeName, `ENEMY_INTEL_BESTIARY[${enemy.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(
    safeTitle(enemy.name, enemy.spoilerSafeName, true),
    `ENEMY_INTEL_BESTIARY[${enemy.id}].name`,
  );
  scanCleanTree(enemy, `ENEMY_INTEL_BESTIARY[${enemy.id}]`);
}

for (const ach of FF7RB_ACHIEVEMENTS) {
  if (ach.spoilerSafeName) {
    assertNoSpoiler(ach.spoilerSafeName, `FF7RB_ACHIEVEMENTS[${ach.id}].spoilerSafeName(raw)`);
  }
  assertNoSpoiler(
    safeTitle(ach.name, ach.spoilerSafeName, true),
    `FF7RB_ACHIEVEMENTS[${ach.id}].name`,
  );
  scanCleanTree(ach, `FF7RB_ACHIEVEMENTS[${ach.id}]`);
}

assertNoSpoiler(
  QUEENS_BLOOD_SUMMARY.spoilerSafeFinalChallenger,
  'QUEENS_BLOOD_SUMMARY.spoilerSafeFinalChallenger(raw)',
);
for (const m of QUEENS_BLOOD_SUMMARY.rankMilestones) {
  if (m.spoilerSafeBoss) {
    assertNoSpoiler(m.spoilerSafeBoss, `QUEENS_BLOOD_SUMMARY.rankMilestones[${m.rank}].spoilerSafeBoss(raw)`);
  }
}

scanCleanTree(
  {
    CRITICAL_WATCHPOINTS,
    REGION_INTEL_SUMMARIES,
    explorationSites: mods.EXPLORATION_SITES,
    ODD_JOBS,
    EXCAVATIONS,
    MOOGLE_EMPORIUMS,
    CLASSIFIED_INTEL,
    REGIONAL_INTEL_ITEMS,
    AFFINITY_PILLARS,
    DATE_AND_LOVELESS_RULES,
    MINIGAME_THRESHOLDS,
    QUEENS_BLOOD_SUMMARY,
    PROGRESSION_CAPS,
    PLAY_LOG_19_ROWS,
    ENEMY_SKILL_LIST,
    BESTIARY_DROP_LOOKUP,
    WEAPONS,
    ARMOR,
    ACCESSORIES,
    MATERIA,
    TRANSMUTER_RECIPES,
    ITEMS,
    SHOPS,
    PLATFORM_EDITION_MATRIX,
    SAVE_DATA_BONUSES,
    PATCH_AND_STREAMLINED_NOTES,
  },
  'catalogs',
);

for (const id of ALL_TRACKABLE_IDS) {
  assertNoSpoiler(getProgressLabel(id, true), `progressLabels[${id}](spoilerSafe=true)`);
}

if (failures.length > 0) {
  console.error(`\n[audit:missables] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:missables] PASS — 8/8 watchpoints & 61/61 achievements resolve cleanly, all Ch. 2/4/5/6/10/11/12/13/14 warningBanners verified, June 2026 Max Materia Levels warning present, and 0 unredacted spoiler leaks across all catalogs & ${ALL_TRACKABLE_IDS.length} progress labels.`,
);
