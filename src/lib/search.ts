import {
  ACCESSORIES,
  ARMOR,
  ITEMS,
  MATERIA,
  SHOPS,
  TRANSMUTER_RECIPES,
  WEAPONS,
} from '../data/arsenalTransmuterShops';
import { CHAPTER_META } from '../data/chapterMeta';
import { WEAPON_DETAILS } from '../data/weaponDetails';
import { ENEMY_INTEL_BESTIARY } from '../data/enemyIntelBestiary';
import { EXPLORATION_SITES } from '../data/explorationSites';
import { ALL_HARD_CHAPTER_IDS, getPerfectJobId } from '../data/progressIds';
import { STORY_WALKTHROUGH } from '../data/storyWalkthrough';
import { FF7RB_ACHIEVEMENTS } from '../data/trophiesAndEditions';
import {
  ARENA_BOUTS,
  COMBAT_SIM_BOUTS,
  MINIGAME_THRESHOLDS,
  PIANO_SONGS,
  QUEENS_BLOOD_CARDS,
  QUEENS_BLOOD_SUMMARY,
  TREASURE_TROVE_ITEMS,
  WEAPON_MANUSCRIPTS,
} from '../data/troveMinigamesSim';
import {
  CH12_DATE_COMPANIONS,
  CLASSIFIED_INTEL,
  EXCAVATIONS,
  MOOGLE_EMPORIUMS,
  ODD_JOBS,
  PROTORELICS,
  REGIONAL_INTEL_ITEMS,
} from '../data/worldIntelAndJobs';
import type { RegionalIntelItemEntry, SearchResultItem } from '../types/guide';
import { cleanSpoilerText, safeTitle } from './spoiler';
import { flattenGuideGroupText, foldSearch } from './textSearch';

interface FoldedSearchEntry {
  title: string;
  subtitle: string;
  keywords: string;
  kind: string;
  paddedHaystack: string;
}

let cachedSafeIndex: SearchResultItem[] | null = null;
let cachedFullIndex: SearchResultItem[] | null = null;

const foldedEntryCache = new WeakMap<SearchResultItem, FoldedSearchEntry>();

const REGIONAL_INTEL_ALIASES: Partial<Record<RegionalIntelItemEntry['kind'], string>> = {
  'Activation Intel': 'Remnawave Tower Activation Tower',
  'Divine Intel': 'Summon Sanctuary',
  'Expedition Intel': 'Lifespring',
};

function foldRankingText(input: string): string {
  return foldSearch(input)
    .replace(/[,?!.:;()[\]{}<>+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getFoldedEntry(item: SearchResultItem): FoldedSearchEntry {
  const existing = foldedEntryCache.get(item);
  if (existing) return existing;

  const title = foldRankingText(item.title);
  const subtitle = foldRankingText(item.subtitle);
  const keywords = foldRankingText(item.keywords);
  const kind = foldRankingText(item.kind);
  const folded: FoldedSearchEntry = {
    title,
    subtitle,
    keywords,
    kind,
    paddedHaystack: ` ${title} ${subtitle} ${keywords} ${kind} `,
  };
  foldedEntryCache.set(item, folded);
  return folded;
}

function matchesWordTokens(paddedHaystack: string, tokens: readonly string[]): boolean {
  const lastIdx = tokens.length - 1;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    // Require whole-word matches for completed 1–2 char tokens so words like "to"/"be"/"a"
    // never match inside unrelated words like "story", "nibel", or "materia".
    const needle = i < lastIdx && tok.length <= 2 ? ` ${tok} ` : ` ${tok}`;
    if (!paddedHaystack.includes(needle)) return false;
  }
  return true;
}

function pushSanitized(
  out: SearchResultItem[],
  spoilerSafe: boolean,
  record: SearchResultItem,
): void {
  if (!spoilerSafe) {
    out.push(record);
    return;
  }
  out.push({
    ...record,
    title: cleanSpoilerText(record.title, true),
    subtitle: cleanSpoilerText(record.subtitle, true),
    keywords: cleanSpoilerText(record.keywords, true),
  });
}

function buildSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  const items: SearchResultItem[] = [];

  // 1. Chapters (14) — also serve as empty-query Quick Jumps
  for (const ch of CHAPTER_META) {
    const title = spoilerSafe
      ? ch.spoilerSafeTitle
      : `${ch.displayNumber}: ${ch.officialTitle}`;
    const bosses = spoilerSafe ? ch.keyBossesSafe : ch.keyBossesReal;
    pushSanitized(items, spoilerSafe, {
      id: `ch-${ch.chapter}`,
      kind: 'Chapter',
      title,
      subtitle: `${ch.region} · ${ch.oddJobsCount} Odd Jobs · ${ch.hardManuscriptsCount} Hard Manuscripts`,
      keywords: [
        ch.displayNumber,
        `Chapter ${ch.chapter}`,
        ch.region,
        ch.summary,
        bosses,
        ch.warningNote ?? '',
      ].join(' '),
      targetView: 'walkthrough',
      targetChapter: ch.chapter,
    });
  }

  // 2. Story Walkthrough Steps (32)
  for (const step of STORY_WALKTHROUGH) {
    const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: step.id,
      kind: 'Walkthrough Step',
      title,
      subtitle: `Ch. ${step.chapter} · ${step.region} · ${step.summary}`,
      keywords: [
        step.id,
        `Chapter ${step.chapter}`,
        `Ch. ${step.chapter}`,
        step.region,
        ...step.scopes,
        ...step.objectives,
        flattenGuideGroupText(step.walkthroughGuide),
        step.warningBanner ?? '',
        step.hardModeTip ?? '',
      ].join(' '),
      targetView: 'walkthrough',
      targetChapter: step.chapter,
      targetAnchorId: step.id,
    });
  }

  // 3. Odd Jobs (36)
  for (const job of ODD_JOBS) {
    pushSanitized(items, spoilerSafe, {
      id: job.id,
      kind: 'Odd Job',
      title: job.name,
      subtitle: `Job #${String(job.number).padStart(2, '0')} · ${job.region} (Ch. ${job.chapter}) · Client: ${job.client}`,
      keywords: [
        job.id,
        `Odd Job ${job.number}`,
        job.region,
        `Ch. ${job.chapter}`,
        job.client,
        job.affinityCompanion,
        job.normalReward,
        job.hardModeManuscript ?? '',
        job.goldStarTip,
        ...job.scopes,
      ].join(' '),
      targetView: 'world',
      targetChapter: job.chapter,
      targetAnchorId: job.id,
    });
    pushSanitized(items, spoilerSafe, {
      id: getPerfectJobId(job.id),
      kind: 'Play Log Check',
      title: `Gold Star: ${job.name}`,
      subtitle: `${job.region} · Ch. ${job.chapter}`,
      keywords: `Perfectly Executed Odd Jobs Play Log ${job.goldStarTip}`,
      targetView: 'world',
      targetAnchorId: job.id,
    });
  }

  for (const site of EXPLORATION_SITES) {
    pushSanitized(items, spoilerSafe, {
      id: site.id,
      kind: site.kind,
      title: site.kind === 'Chocobo Stop' ? `Chocobo Stop: ${site.name}` : site.name,
      subtitle: `${site.region} · Ch. ${site.chapter}`,
      keywords: `${site.id} ${site.directions} ${site.chests?.join(' ') ?? 'Golden Plume Cushion'}`,
      targetView: 'world',
      targetAnchorId: site.id,
    });
  }

  ALL_HARD_CHAPTER_IDS.forEach((id, index) => pushSanitized(items, spoilerSafe, {
    id,
    kind: 'Play Log Check',
    title: `Hard Mode clear: Chapter ${index + 1}`,
    subtitle: 'Postgame · Chapter Select',
    keywords: 'Hard Mode chapter clear Play Log Of Hardy Stock',
    targetView: 'walkthrough',
    targetChapter: 14,
    targetAnchorId: id,
  }));

  // 4. Protorelics (28)
  for (const proto of PROTORELICS) {
    const title = safeTitle(proto.name, proto.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: proto.id,
      kind: 'Protorelic',
      title,
      subtitle: `${proto.region} Step ${proto.stepNumber}/4 · ${proto.unlockChapter} · ${proto.reward}`,
      keywords: [
        proto.id,
        proto.region,
        `Protorelic ${proto.stepNumber}`,
        proto.unlockChapter,
        proto.mechanic,
        proto.reward,
        proto.notes ?? '',
      ].join(' '),
      targetView: 'world',
      targetAnchorId: proto.id,
    });
  }

  // 5. Excavations (10)
  for (const exc of EXCAVATIONS) {
    pushSanitized(items, spoilerSafe, {
      id: exc.id,
      kind: 'Excavation',
      title: exc.name,
      subtitle: `${exc.region} · ${exc.lifespringRequirement} · Chips: ${exc.chips.join(', ')}`,
      keywords: [
        exc.id,
        exc.region,
        exc.lifespringRequirement,
        'Transmuter Chip',
        ...exc.chips,
      ].join(' '),
      targetView: 'world',
      targetAnchorId: exc.id,
    });
  }

  // 6. Moogle Emporiums (7)
  for (const mog of MOOGLE_EMPORIUMS) {
    pushSanitized(items, spoilerSafe, {
      id: mog.id,
      kind: 'Moogle Emporium',
      title: mog.intelName,
      subtitle: `Rank ${mog.rank} · ${mog.region} (${mog.unlockChapter}) · ${mog.keyStock}`,
      keywords: [
        mog.id,
        `Moogle Rank ${mog.rank}`,
        mog.region,
        mog.unlockChapter,
        mog.keyStock,
      ].join(' '),
      targetView: 'world',
      targetAnchorId: mog.id,
    });
  }

  // 7. Classified Intel Bosses (6)
  for (const cls of CLASSIFIED_INTEL) {
    pushSanitized(items, spoilerSafe, {
      id: cls.id,
      kind: 'Classified Intel',
      title: cls.bossName,
      subtitle: `${cls.region} Classified Intel · Normal: ${cls.normalDrop} · Hard: ${cls.hardModeManuscript}`,
      keywords: [
        cls.id,
        cls.region,
        cls.unlockRequirement,
        cls.normalDrop,
        cls.hardModeManuscript,
        cls.tactics,
      ].join(' '),
      targetView: 'world',
      targetAnchorId: cls.id,
    });
  }

  // 8. Johnny's Treasure Trove (88)
  for (const trove of TREASURE_TROVE_ITEMS) {
    const title = safeTitle(trove.name, trove.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: trove.id,
      kind: 'Treasure Trove',
      title,
      subtitle: `Trove #${String(trove.number).padStart(2, '0')} · ${trove.category} (${trove.chapter})${trove.gpCost ? ` · ${trove.gpCost.toLocaleString()} GP` : ''}`,
      keywords: [
        trove.id,
        `Trove ${trove.number}`,
        'Johnny Seaside Inn',
        trove.category,
        trove.chapter,
        trove.requirement,
        trove.bottleneckNote ?? '',
        trove.gpCost ? `${trove.gpCost} GP` : '',
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: trove.id,
    });
  }

  // 9. Piano Songs (8)
  for (const song of PIANO_SONGS) {
    const title = safeTitle(song.title, song.spoilerSafeTitle, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: song.id,
      kind: 'Piano Song',
      title,
      subtitle: `Piano #${song.number} (${song.difficultyStars}★) · A-Rank ${song.aRankScore.toLocaleString()} · S-Rank ${song.sRankScore.toLocaleString()} · ${song.reward}`,
      keywords: [
        song.id,
        `Piano ${song.number}`,
        song.chapterAndLocation,
        song.reward,
        song.notes ?? '',
        song.requiredForTrophy ? 'Piano Virtuoso trophy' : 'Bonus sheet music',
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: song.id,
    });
  }

  // 10. Minigame Thresholds (17) + Queen's Blood Master Guide (qb-summary)
  const qbFinalChallenger = spoilerSafe
    ? QUEENS_BLOOD_SUMMARY.spoilerSafeFinalChallenger
    : QUEENS_BLOOD_SUMMARY.finalChallengerName;
  pushSanitized(items, spoilerSafe, {
    id: 'qb-summary',
    kind: 'Minigame',
    title: "Queen's Blood",
    subtitle: `${QUEENS_BLOOD_SUMMARY.totalCards} Cards (${QUEENS_BLOOD_SUMMARY.standardCards} Standard + ${QUEENS_BLOOD_SUMMARY.legendaryCards} Legendary) · ${QUEENS_BLOOD_SUMMARY.totalOpponents} Opponents · Max Rank ${QUEENS_BLOOD_SUMMARY.maxRank}`,
    keywords: [
      'qb-summary',
      'Queens Blood',
      QUEENS_BLOOD_SUMMARY.maxRankTitle,
      qbFinalChallenger,
      QUEENS_BLOOD_SUMMARY.missablePolicy,
      QUEENS_BLOOD_SUMMARY.cardCarnivalNote,
      QUEENS_BLOOD_SUMMARY.goldSaucerNote,
      QUEENS_BLOOD_SUMMARY.thorinsShopNote,
      QUEENS_BLOOD_SUMMARY.gpExchangeNote,
      QUEENS_BLOOD_SUMMARY.boosterPacksNote,
      flattenGuideGroupText(QUEENS_BLOOD_SUMMARY.finalChallengerGuide),
      ...QUEENS_BLOOD_SUMMARY.rankMilestones.map((m) =>
        [
          m.rankTitle,
          spoilerSafe ? (m.spoilerSafeBoss ?? m.bossOpponent ?? '') : (m.bossOpponent ?? ''),
          m.bossLocation ?? '',
          m.rewardCard ?? '',
        ].join(' '),
      ),
    ].join(' '),
    targetView: 'trove',
    targetAnchorId: 'qb-summary',
  });

  for (const mg of MINIGAME_THRESHOLDS) {
    pushSanitized(items, spoilerSafe, {
      id: mg.id,
      kind: 'Minigame',
      title: mg.name,
      subtitle: `${mg.location} · 100%: ${mg.requiredFor100}`,
      keywords: [
        mg.id,
        mg.location,
        mg.tiers,
        mg.requiredFor100,
        mg.troveItems,
        mg.tip,
        flattenGuideGroupText(mg.strategyGuide),
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: mg.id,
    });
  }

  // 11. Weapon Manuscripts (112)
  for (const ms of WEAPON_MANUSCRIPTS) {
    const source = safeTitle(ms.source, ms.spoilerSafeSource, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: ms.id,
      kind: 'Manuscript',
      title: ms.title,
      subtitle: `${ms.character} ${ms.volume} · ${ms.difficulty} · ${ms.chapter} · ${source}`,
      keywords: [
        ms.id,
        ms.character,
        ms.volume,
        ms.difficulty,
        ms.category,
        ms.chapter,
        source,
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: ms.id,
    });
  }

  // 12. Combat Simulator Bouts (64: 56 Chadley + 8 Shinra Manor)
  for (const bout of COMBAT_SIM_BOUTS) {
    const title = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: bout.id,
      kind: 'Combat Simulator',
      title,
      subtitle: `${bout.terminal} · ${bout.tier} (${bout.rounds}) · Reward: ${bout.reward}`,
      keywords: [
        bout.id,
        bout.terminal,
        bout.tier,
        bout.regionOrChapter,
        bout.rounds,
        bout.unlockRequirement,
        bout.reward,
        bout.notes ?? '',
        flattenGuideGroupText(bout.buildGuide),
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: bout.id,
    });
  }

  // 13. Enemy Intel Bestiary (230)
  for (const enemy of ENEMY_INTEL_BESTIARY) {
    const title = safeTitle(enemy.name, enemy.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: enemy.id,
      kind: 'Enemy Intel',
      title,
      subtitle: `Intel #${String(enemy.intelNumber).padStart(3, '0')} · ${enemy.bucket}${enemy.isBoss ? ' · Boss' : ''}${enemy.vrOnly ? ' · VR Only' : ''}`,
      keywords: [
        enemy.id,
        `#${String(enemy.intelNumber).padStart(3, '0')}`,
        `Intel ${enemy.intelNumber}`,
        enemy.bucket,
        enemy.encounterNotes,
        enemy.damageAffinities,
        enemy.statusImmunities,
        enemy.pressureAndStagger,
        enemy.dropsStealMorph,
        enemy.assessTrapWarning ?? '',
        enemy.tacticalNotes,
        enemy.replayNotes ?? '',
      ].join(' '),
      targetView: 'bestiary',
      targetAnchorId: enemy.id,
    });
  }

  // 14. Weapons (49)
  for (const wpn of WEAPONS) {
    pushSanitized(items, spoilerSafe, {
      id: wpn.id,
      kind: 'Weapon',
      title: wpn.name,
      subtitle: `${wpn.character} · Ability: ${wpn.ability} · ${wpn.chapter}`,
      keywords: [
        wpn.id,
        wpn.character,
        wpn.ability,
        wpn.chapter,
        WEAPON_DETAILS[wpn.id]?.abilityEffect ?? '',
        WEAPON_DETAILS[wpn.id]?.proficiency ?? '',
        wpn.acquisition,
        wpn.vendorFallbackNote,
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: wpn.id,
    });
  }

  // 15. Armor (68)
  for (const arm of ARMOR) {
    pushSanitized(items, spoilerSafe, {
      id: arm.id,
      kind: 'Armor',
      title: arm.name,
      subtitle: `${arm.tier} · ${arm.statsSummary}`,
      keywords: [arm.id, arm.tier, arm.statsSummary, arm.acquisition].join(' '),
      targetView: 'arsenal',
      targetAnchorId: arm.id,
    });
  }

  // 16. Accessories (98)
  for (const acc of ACCESSORIES) {
    pushSanitized(items, spoilerSafe, {
      id: acc.id,
      kind: 'Accessory',
      title: acc.name,
      subtitle: `${acc.category} · ${acc.effect}`,
      keywords: [acc.id, acc.category, acc.effect, acc.acquisition, acc.replayNotes ?? ''].join(' '),
      targetView: 'arsenal',
      targetAnchorId: acc.id,
    });
  }

  // 17. Materia (85)
  for (const mat of MATERIA) {
    pushSanitized(items, spoilerSafe, {
      id: mat.id,
      kind: 'Materia',
      title: mat.name,
      subtitle: `${mat.color} · ${mat.copyLimit} · ${mat.effect}`,
      keywords: [
        mat.id,
        mat.color,
        mat.copyLimit,
        mat.acquisition,
        mat.effect,
        mat.notes ?? '',
        mat.replayNotes ?? '',
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: mat.id,
    });
  }

  // 18. Item Transmuter Recipes (26)
  for (const rec of TRANSMUTER_RECIPES) {
    pushSanitized(items, spoilerSafe, {
      id: rec.id,
      kind: 'Transmuter Recipe',
      title: rec.name,
      subtitle: `Craft Lv. ${rec.craftLevel} · ${rec.category} · ${rec.materials}`,
      keywords: [
        rec.id,
        `Craftsmanship Lv. ${rec.craftLevel}`,
        rec.category,
        rec.materials,
        rec.chipSource,
        ...(rec.bestiarySources ?? []),
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: rec.id,
    });
  }

  // 19. Items & Key Materials (48)
  for (const itm of ITEMS) {
    pushSanitized(items, spoilerSafe, {
      id: itm.id,
      kind: 'Item',
      title: itm.name,
      subtitle: `${itm.category} · ${itm.effect}`,
      keywords: [
        itm.id,
        itm.category,
        itm.effect,
        itm.acquisition,
        ...(itm.bestiarySources ?? []),
        ...(itm.shopSources ?? []),
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: itm.id,
    });
  }

  // 20. Shops (28)
  for (const shop of SHOPS) {
    pushSanitized(items, spoilerSafe, {
      id: shop.id,
      kind: 'Shop',
      title: shop.name,
      subtitle: `${shop.regionOrHub} · Currency: ${shop.currency} (${shop.stock.length} rows)`,
      keywords: [
        shop.id,
        shop.regionOrHub,
        shop.currency,
        shop.notes ?? '',
        ...shop.stock.map((row) => `${row.item} ${row.price} ${row.condition ?? ''}`),
      ].join(' '),
      targetView: 'arsenal',
      targetAnchorId: shop.id,
    });
  }

  // 21. Trophies / Achievements (61)
  for (const ach of FF7RB_ACHIEVEMENTS) {
    const title = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: ach.id,
      kind: 'Trophy / Achievement',
      title,
      subtitle: `#${String(ach.number).padStart(2, '0')} · ${ach.psGrade} · ${ach.tag} · ${ach.description}`,
      keywords: [
        ach.id,
        `Trophy ${ach.number}`,
        ach.psGrade,
        ach.tag,
        ach.description,
        ach.guideTip,
      ].join(' '),
      targetView: 'trophies',
      targetAnchorId: ach.id,
    });
  }

  // 22. Regional World Intel (118: 4 Chocobo + 32 Towers + 32 Fiend + 18 Divine + 32 Lifesprings)
  for (const intel of REGIONAL_INTEL_ITEMS) {
    pushSanitized(items, spoilerSafe, {
      id: intel.id,
      kind: 'Regional Intel',
      title: intel.name,
      subtitle: `${intel.kind} · ${intel.region} (${intel.chapter})`,
      keywords: [
        intel.id,
        'World Intel',
        intel.kind,
        REGIONAL_INTEL_ALIASES[intel.kind] ?? '',
        intel.region,
        intel.chapter,
        intel.details,
      ].join(' '),
      targetView: 'world',
      targetAnchorId: intel.id,
    });
  }

  // 23. Chapter 12 Date Companions (6)
  for (const date of CH12_DATE_COMPANIONS) {
    const title = safeTitle(date.companion, date.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: date.id,
      kind: 'Date Companion',
      title,
      subtitle: `${date.chapter} Skywheel Date · Loveless: ${date.lovelessRole}`,
      keywords: [
        date.id,
        'Chapter 12 Date',
        'Gold Saucer Date',
        'Skywheel',
        date.chapter,
        date.requirements,
        date.lovelessRole,
        date.replayNotes ?? '',
      ].join(' '),
      targetView: 'world',
      targetAnchorId: date.id,
    });
  }

  // 24. Arena Bouts (44: 33 Musclehead Colosseum + 11 Beast Battleground)
  for (const bout of ARENA_BOUTS) {
    const title = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    pushSanitized(items, spoilerSafe, {
      id: bout.id,
      kind: 'Arena Bout',
      title,
      subtitle: `${bout.venue} · ${bout.tier} · Reward: ${bout.reward}`,
      keywords: [
        bout.id,
        bout.venue,
        bout.tier,
        bout.unlockRequirement,
        bout.enemiesSummary,
        bout.reward,
        bout.notes ?? '',
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: bout.id,
    });
  }

  // 25. Queen's Blood Cards (145: 85 Standard + 60 Legendary)
  for (const card of QUEENS_BLOOD_CARDS) {
    const title = safeTitle(card.name, card.spoilerSafeName, spoilerSafe);
    const numStr = String(card.cardNumber).padStart(3, '0');
    pushSanitized(items, spoilerSafe, {
      id: card.id,
      kind: "Queen's Blood Card",
      title,
      subtitle: `Card #${numStr} · ${card.rarity} · ${card.sourceType} (${card.chapter})`,
      keywords: [
        card.id,
        `#${numStr}`,
        `Card ${card.cardNumber}`,
        "Queen's Blood",
        card.rarity,
        card.sourceType,
        card.chapter,
        card.acquisition,
      ].join(' '),
      targetView: 'trove',
      targetAnchorId: card.id,
    });
  }

  return items;
}

export function getSearchIndex(spoilerSafe: boolean): SearchResultItem[] {
  if (spoilerSafe) {
    if (!cachedSafeIndex) {
      cachedSafeIndex = buildSearchIndex(true);
    }
    return cachedSafeIndex;
  }
  if (!cachedFullIndex) {
    cachedFullIndex = buildSearchIndex(false);
  }
  return cachedFullIndex;
}

function scoreMatch(
  folded: FoldedSearchEntry,
  foldedQuery: string,
  tokens: readonly string[],
): number {
  let score = 0;

  if (folded.title === foldedQuery) {
    score += 1200;
  } else if (folded.title.startsWith(foldedQuery)) {
    score += 800;
  } else if (folded.title.includes(foldedQuery)) {
    score += 550;
  }

  let titleTokenHits = 0;
  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i]!;
    if (folded.title.includes(tok)) {
      titleTokenHits += 1;
      score += 60;
      if (folded.title.startsWith(tok) || folded.title.includes(` ${tok}`)) {
        score += 25;
      }
    } else if (folded.subtitle.includes(tok)) {
      score += 25;
    } else if (folded.keywords.includes(tok)) {
      score += 10;
    }
  }

  if (titleTokenHits === tokens.length) {
    score += 350;
  }

  if (folded.subtitle.includes(foldedQuery)) {
    score += 150;
  } else if (folded.keywords.includes(foldedQuery)) {
    score += 80;
  }

  if (folded.kind === foldedQuery || folded.kind.includes(foldedQuery)) {
    score += 40;
  }

  // Slight tie-breaker favoring concise titles over long step/summary titles
  score += Math.max(0, 60 - folded.title.length);

  return score;
}

export function runSearchWithTotal(
  index: readonly SearchResultItem[],
  query: string,
  limit = 40,
): { items: SearchResultItem[]; total: number } {
  const safeLimit = Math.max(0, limit);
  const foldedQuery = foldRankingText(query);

  if (!foldedQuery) {
    const chapters: SearchResultItem[] = [];
    for (let i = 0; i < index.length; i += 1) {
      const item = index[i]!;
      if (item.kind === 'Chapter') {
        chapters.push(item);
      }
    }
    return {
      items: chapters.slice(0, safeLimit),
      total: chapters.length,
    };
  }

  const tokens = foldedQuery.split(' ').filter(Boolean);

  const scored: Array<{ item: SearchResultItem; score: number; order: number }> = [];

  for (let i = 0; i < index.length; i += 1) {
    const item = index[i]!;
    const folded = getFoldedEntry(item);
    if (!matchesWordTokens(folded.paddedHaystack, tokens)) continue;
    scored.push({
      item,
      score: scoreMatch(folded, foldedQuery, tokens),
      order: i,
    });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.order - b.order;
  });

  const total = scored.length;
  const items = scored.slice(0, safeLimit).map((entry) => entry.item);
  return { items, total };
}
