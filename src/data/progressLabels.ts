import { WEAPONS } from './arsenalTransmuterShops';
import { ENEMY_INTEL_BESTIARY } from './enemyIntelBestiary';
import { EXPLORATION_SITES } from './explorationSites';
import { ALL_HARD_CHAPTER_IDS, getPerfectJobId } from './progressIds';
import { STORY_WALKTHROUGH } from './storyWalkthrough';
import { FF7RB_ACHIEVEMENTS } from './trophiesAndEditions';
import {
  ARENA_BOUTS,
  COMBAT_SIM_BOUTS,
  PIANO_SONGS,
  QUEENS_BLOOD_CARDS,
  TREASURE_TROVE_ITEMS,
  WEAPON_MANUSCRIPTS,
} from './troveMinigamesSim';
import {
  CH12_DATE_COMPANIONS,
  CLASSIFIED_INTEL,
  EXCAVATIONS,
  MOOGLE_EMPORIUMS,
  ODD_JOBS,
  PROTORELICS,
  REGIONAL_INTEL_ITEMS,
} from './worldIntelAndJobs';
import { cleanSpoilerText, safeTitle } from '../lib/spoiler';

let cachedSafeLabels: Map<string, string> | null = null;
let cachedFullLabels: Map<string, string> | null = null;

function buildProgressLabels(spoilerSafe: boolean): Map<string, string> {
  const map = new Map<string, string>();
  const setLabel = (id: string, rawLabel: string) => {
    map.set(id, cleanSpoilerText(rawLabel, spoilerSafe));
  };

  for (const step of STORY_WALKTHROUGH) {
    const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
    setLabel(step.id, `Walkthrough: ${title}`);
  }

  for (const job of ODD_JOBS) {
    setLabel(
      job.id,
      `Odd Job #${String(job.number).padStart(2, '0')}: ${job.name} (${job.region})`,
    );
    setLabel(getPerfectJobId(job.id), `Gold Star: ${job.name}`);
  }

  for (const site of EXPLORATION_SITES) {
    setLabel(site.id, `${site.kind} (${site.region}): ${site.name}`);
  }
  ALL_HARD_CHAPTER_IDS.forEach((id, index) => setLabel(id, `Hard Mode clear: Chapter ${index + 1}`));

  for (const proto of PROTORELICS) {
    const name = safeTitle(proto.name, proto.spoilerSafeName, spoilerSafe);
    setLabel(proto.id, `Protorelic (${proto.region} ${proto.stepNumber}/4): ${name}`);
  }

  for (const exc of EXCAVATIONS) {
    setLabel(exc.id, `Excavation (${exc.region}): ${exc.name}`);
  }

  for (const mog of MOOGLE_EMPORIUMS) {
    setLabel(mog.id, `Moogle Rank ${mog.rank}: ${mog.intelName}`);
  }

  for (const cls of CLASSIFIED_INTEL) {
    setLabel(cls.id, `Classified Intel (${cls.region}): ${cls.bossName}`);
  }

  for (const intel of REGIONAL_INTEL_ITEMS) {
    setLabel(intel.id, `${intel.kind} (${intel.region}): ${intel.name}`);
  }

  for (const date of CH12_DATE_COMPANIONS) {
    const name = safeTitle(date.companion, date.spoilerSafeName, spoilerSafe);
    setLabel(date.id, `Ch. 12 Date: ${name}`);
  }

  for (const item of TREASURE_TROVE_ITEMS) {
    const name = safeTitle(item.name, item.spoilerSafeName, spoilerSafe);
    setLabel(item.id, `Treasure Trove #${String(item.number).padStart(2, '0')}: ${name}`);
  }

  for (const song of PIANO_SONGS) {
    const title = safeTitle(song.title, song.spoilerSafeTitle, spoilerSafe);
    setLabel(song.id, `Piano #${song.number}: ${title}`);
  }

  for (const card of QUEENS_BLOOD_CARDS) {
    const name = safeTitle(card.name, card.spoilerSafeName, spoilerSafe);
    setLabel(card.id, `Queen's Blood #${String(card.cardNumber).padStart(3, '0')}: ${name}`);
  }

  for (const ms of WEAPON_MANUSCRIPTS) {
    const source = safeTitle(ms.source, ms.spoilerSafeSource, spoilerSafe);
    setLabel(ms.id, `Manuscript (${ms.character}): ${ms.title} — ${source}`);
  }

  for (const bout of COMBAT_SIM_BOUTS) {
    const name = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    const prefix = bout.terminal === 'Chadley' ? 'Chadley VR' : 'Shinra Sim';
    setLabel(bout.id, `${prefix}: ${name}`);
  }

  for (const bout of ARENA_BOUTS) {
    const name = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    setLabel(bout.id, `${bout.venue}: ${name}`);
  }

  for (const wpn of WEAPONS) {
    setLabel(wpn.id, `Weapon (${wpn.character}): ${wpn.name}`);
  }

  for (const enemy of ENEMY_INTEL_BESTIARY) {
    const name = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
    setLabel(enemy.id, `Enemy Intel #${String(enemy.intelNumber).padStart(3, '0')}: ${name}`);
  }

  for (const ach of FF7RB_ACHIEVEMENTS) {
    const name = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    setLabel(ach.id, `Trophy #${String(ach.number).padStart(2, '0')}: ${name}`);
  }

  return map;
}

function getLabelMap(spoilerSafe: boolean): Map<string, string> {
  if (spoilerSafe) {
    if (!cachedSafeLabels) {
      cachedSafeLabels = buildProgressLabels(true);
    }
    return cachedSafeLabels;
  }
  if (!cachedFullLabels) {
    cachedFullLabels = buildProgressLabels(false);
  }
  return cachedFullLabels;
}

/**
 * Returns a human-readable, spoiler-aware label for guide and Play Log checks.
 */
export function getProgressLabel(id: string, spoilerSafe: boolean): string {
  const map = getLabelMap(spoilerSafe);
  const found = map.get(id);
  if (found !== undefined) return found;
  return cleanSpoilerText(id, spoilerSafe);
}
