// Strictly ZERO runtime imports so core entry chunk & storage.ts stay lightweight.
import type { GuidePlatform, PlaystyleMode } from '../types/guide';

function numberedIds(prefix: string, count: number, padWidth = 2): string[] {
  return Array.from(
    { length: count },
    (_, i) => `${prefix}-${String(i + 1).padStart(padWidth, '0')}`,
  );
}

export function calcProgressPercent(done: number, total: number): number {
  if (total <= 0) return 0;
  if (done >= total) return 100;
  return Math.min(99, Math.round((done / total) * 100));
}

export const ALL_STEP_IDS: readonly string[] = numberedIds('step', 32, 2);

export const CHRONOLOGICAL_STEP_IDS: readonly string[] = [
  'step-01',
  'step-02',
  'step-03',
  'step-04',
  'step-05',
  'step-06',
  'step-07',
  'step-08',
  'step-09',
  'step-10',
  'step-11',
  'step-12',
  'step-13',
  'step-14',
  'step-15',
  'step-17',
  'step-16',
  'step-19',
  'step-18',
  'step-21',
  'step-20',
  'step-22',
  'step-24',
  'step-25',
  'step-23',
  'step-26',
  'step-27',
  'step-28',
  'step-29',
  'step-30',
  'step-31',
  'step-32',
];

export const STEP_ORDER_BY_ID: Readonly<Record<string, number>> = Object.fromEntries(
  CHRONOLOGICAL_STEP_IDS.map((id, index) => [id, index + 1]),
);
export const ALL_JOB_IDS: readonly string[] = numberedIds('job', 36, 2);
export const ALL_PROTO_IDS: readonly string[] = numberedIds('proto', 28, 2);
export const ALL_EXC_IDS: readonly string[] = numberedIds('exc', 10, 2);
export const ALL_MOOGLE_IDS: readonly string[] = numberedIds('mog', 7, 2);
export const ALL_CLASSIFIED_IDS: readonly string[] = numberedIds('cls', 6, 2);
export const ALL_CHOCOBO_INTEL_IDS: readonly string[] = numberedIds('ci', 4, 2);
export const ALL_TOWER_IDS: readonly string[] = numberedIds('twr', 32, 2);
export const ALL_FIEND_INTEL_IDS: readonly string[] = numberedIds('fnd', 32, 2);
export const ALL_DIVINE_INTEL_IDS: readonly string[] = numberedIds('div', 18, 2);
export const ALL_LIFESPRING_IDS: readonly string[] = numberedIds('lsp', 32, 2);
export const ALL_REGIONAL_INTEL_IDS: readonly string[] = [
  ...ALL_CHOCOBO_INTEL_IDS,
  ...ALL_TOWER_IDS,
  ...ALL_FIEND_INTEL_IDS,
  ...ALL_DIVINE_INTEL_IDS,
  ...ALL_LIFESPRING_IDS,
]; // 118 (+ 28 proto + 10 exc + 7 mog + 6 cls = exact 169 World Intel!)
export const ALL_DATE_IDS: readonly string[] = numberedIds('date', 6, 2);
export const ALL_TROVE_IDS: readonly string[] = numberedIds('trove', 88, 2);
export const ALL_PIANO_IDS: readonly string[] = numberedIds('piano', 8, 2);
export const ALL_QB_CARD_IDS: readonly string[] = numberedIds('qb', 145, 3);
export const ALL_MANUSCRIPT_IDS: readonly string[] = numberedIds('ms', 112, 3);
export const ALL_VR_IDS: readonly string[] = numberedIds('vr', 56, 2);
export const ALL_SHINRA_SIM_IDS: readonly string[] = numberedIds('sm', 8, 2);
export const ALL_COLOSSEUM_IDS: readonly string[] = numberedIds('col', 33, 2);
export const ALL_BEAST_BG_IDS: readonly string[] = numberedIds('bb', 11, 2);
export const ALL_WEAPON_IDS: readonly string[] = numberedIds('wpn', 49, 2);
export const ALL_BESTIARY_IDS: readonly string[] = numberedIds('ei', 230, 3);
export const ALL_ACHIEVEMENT_IDS: readonly string[] = numberedIds('ach', 61, 2);

// Core achievements excluding Platinum wrapper (ach-01 The Planet's Hope)
export const CORE_ACHIEVEMENT_IDS: readonly string[] = ALL_ACHIEVEMENT_IDS.slice(1); // 60

// Main story steps plus the Chapter 12 departure check.
export const STORY_MODE_STEP_IDS: readonly string[] = [
  'step-01',
  'step-02',
  'step-03',
  'step-04',
  'step-05',
  'step-06',
  'step-07',
  'step-08',
  'step-09',
  'step-10',
  'step-12',
  'step-13',
  'step-14',
  'step-17',
  'step-19',
  'step-21',
  'step-24',
  'step-25',
  'step-23',
  'step-27',
  'step-28',
  'step-29',
];

// Story completion trophies (Ch. 1–14 clears: ach-02..ach-15)
export const STORY_ACHIEVEMENT_IDS: readonly string[] = ALL_ACHIEVEMENT_IDS.slice(1, 15); // 14

// Dorian's 6 Piano Outreach sheets required for Piano Virtuoso (excludes bonus #7 & #8)
export const PLATINUM_PIANO_IDS: readonly string[] = ALL_PIANO_IDS.slice(0, 6); // 6

const PLATINUM_BASE_IDS: readonly string[] = [
  ...ALL_STEP_IDS,
  ...ALL_JOB_IDS,
  ...ALL_PROTO_IDS,
  ...ALL_EXC_IDS,
  ...ALL_MOOGLE_IDS,
  ...ALL_CLASSIFIED_IDS,
  ...ALL_REGIONAL_INTEL_IDS,
  ...ALL_TROVE_IDS,
  ...PLATINUM_PIANO_IDS,
  ...ALL_VR_IDS,
  ...ALL_SHINRA_SIM_IDS,
  ...ALL_COLOSSEUM_IDS,
  ...ALL_BEAST_BG_IDS,
  ...ALL_WEAPON_IDS,
]; // 488 base Platinum milestones (+ 60 core trophies = 548 on achievement platforms)

export const ALL_CHOCOBO_STOP_IDS: readonly string[] = numberedIds('stop', 48);
export const ALL_CACHE_IDS: readonly string[] = numberedIds('cache', 49);
export const ALL_HARD_CHAPTER_IDS: readonly string[] = numberedIds('hard-ch', 14);

export function getPerfectJobId(jobId: string): string {
  return `perfect-${jobId}`;
}

const ALL_PERFECT_JOB_IDS = ALL_JOB_IDS.map(getPerfectJobId);
const GUIDE_CHECKLIST_IDS: readonly string[] = [
  ...ALL_STEP_IDS,
  ...ALL_JOB_IDS,
  ...ALL_PROTO_IDS,
  ...ALL_EXC_IDS,
  ...ALL_MOOGLE_IDS,
  ...ALL_CLASSIFIED_IDS,
  ...ALL_REGIONAL_INTEL_IDS,
  ...ALL_DATE_IDS,
  ...ALL_TROVE_IDS,
  ...ALL_PIANO_IDS,
  ...ALL_QB_CARD_IDS,
  ...ALL_MANUSCRIPT_IDS,
  ...ALL_VR_IDS,
  ...ALL_SHINRA_SIM_IDS,
  ...ALL_COLOSSEUM_IDS,
  ...ALL_BEAST_BG_IDS,
  ...ALL_WEAPON_IDS,
  ...ALL_BESTIARY_IDS,
  ...ALL_ACHIEVEMENT_IDS,
];

// Separate Play Log counters share the existing checked map, not the Guide Checklist meter.
export const ALL_TRACKABLE_IDS: readonly string[] = [
  ...GUIDE_CHECKLIST_IDS,
  ...ALL_CHOCOBO_STOP_IDS,
  ...ALL_CACHE_IDS,
  ...ALL_PERFECT_JOB_IDS,
  ...ALL_HARD_CHAPTER_IDS,
];

export const VALID_WATCHPOINT_IDS = [
  'wp-ch12-point-of-no-return',
  'wp-chapter-select-quest-reset',
  'wp-ch10-river-of-lights-order',
  'wp-protorelic-assess-traps',
  'wp-2026-max-materia-warning',
  'wp-hard-mode-chocobo-cushions',
  'wp-cant-stop-patch-1030',
  'wp-loveless-three-heroine-runs',
] as const;

export type ValidWatchpointId = (typeof VALID_WATCHPOINT_IDS)[number];

export const VALID_NOTE_KEYS = [
  'hub-notes',
  'walkthrough-notes',
  'world-intel-notes',
  'affinity-date-notes',
  'trove-minigames-notes',
  'queens-blood-notes',
  'vr-loadouts',
  'bestiary-notes',
  'arsenal-transmuter-notes',
  'hard-mode-notes',
] as const;

export type ValidNoteKey = (typeof VALID_NOTE_KEYS)[number];

export interface ProgressSummary {
  stepsDone: number;
  stepsTotal: number;
  jobsDone: number;
  jobsTotal: number;
  protoDone: number;
  protoTotal: number;
  excDone: number;
  excTotal: number;
  moogleDone: number;
  moogleTotal: number;
  classifiedDone: number;
  classifiedTotal: number;
  regionalIntelDone: number;
  regionalIntelTotal: number;
  worldIntelDone: number; // exact 169/169 combined!
  worldIntelTotal: number;
  datesDone: number;
  datesTotal: number;
  troveDone: number;
  troveTotal: number;
  pianoDone: number;
  pianoTotal: number;
  qbCardsDone: number;
  qbCardsTotal: number;
  manuscriptsDone: number;
  manuscriptsTotal: number;
  vrDone: number;
  vrTotal: number;
  shinraSimDone: number;
  shinraSimTotal: number;
  colosseumDone: number;
  colosseumTotal: number;
  beastBgDone: number;
  beastBgTotal: number;
  weaponsDone: number;
  weaponsTotal: number;
  bestiaryDone: number;
  bestiaryTotal: number;
  platformAchDone: number;
  platformAchTotal: number;
  platformAchPercent: number;
  hasSystemAchievements: boolean;
  chocoboStopsDone: number;
  cachesDone: number;
  perfectJobsDone: number;
  hardChaptersDone: number;
  overallDone: number;
  overallTotal: number;
  overallPercent: number;
}

function countDone(ids: readonly string[], checked: Record<string, true>): number {
  let n = 0;
  for (let i = 0; i < ids.length; i += 1) {
    if (checked[ids[i]!]) n += 1;
  }
  return n;
}

export function getProgressSummary(
  checked: Record<string, true>,
  platform: GuidePlatform,
): ProgressSummary {
  const stepsDone = countDone(ALL_STEP_IDS, checked);
  const jobsDone = countDone(ALL_JOB_IDS, checked);
  const protoDone = countDone(ALL_PROTO_IDS, checked);
  const excDone = countDone(ALL_EXC_IDS, checked);
  const moogleDone = countDone(ALL_MOOGLE_IDS, checked);
  const classifiedDone = countDone(ALL_CLASSIFIED_IDS, checked);
  const regionalIntelDone = countDone(ALL_REGIONAL_INTEL_IDS, checked);
  const worldIntelDone = protoDone + excDone + moogleDone + classifiedDone + regionalIntelDone;
  const worldIntelTotal =
    ALL_PROTO_IDS.length +
    ALL_EXC_IDS.length +
    ALL_MOOGLE_IDS.length +
    ALL_CLASSIFIED_IDS.length +
    ALL_REGIONAL_INTEL_IDS.length; // 169
  const datesDone = countDone(ALL_DATE_IDS, checked);
  const troveDone = countDone(ALL_TROVE_IDS, checked);
  const pianoDone = countDone(ALL_PIANO_IDS, checked);
  const qbCardsDone = countDone(ALL_QB_CARD_IDS, checked);
  const manuscriptsDone = countDone(ALL_MANUSCRIPT_IDS, checked);
  const vrDone = countDone(ALL_VR_IDS, checked);
  const shinraSimDone = countDone(ALL_SHINRA_SIM_IDS, checked);
  const colosseumDone = countDone(ALL_COLOSSEUM_IDS, checked);
  const beastBgDone = countDone(ALL_BEAST_BG_IDS, checked);
  const weaponsDone = countDone(ALL_WEAPON_IDS, checked);
  const bestiaryDone = countDone(ALL_BESTIARY_IDS, checked);

  const hasSystemAchievements = platform !== 'switch2';
  const coreAchDone = countDone(CORE_ACHIEVEMENT_IDS, checked);
  const platDone = checked['ach-01'] ? 1 : 0;
  const platformAchDone = hasSystemAchievements ? coreAchDone + platDone : 0;
  const platformAchTotal = hasSystemAchievements ? ALL_ACHIEVEMENT_IDS.length : 0;

  // Overall excludes ach-01 Platinum wrapper (1,043 milestones on trophy platforms; 983 on Switch 2 Play Log)
  const baseDone =
    stepsDone +
    jobsDone +
    worldIntelDone +
    datesDone +
    troveDone +
    pianoDone +
    qbCardsDone +
    manuscriptsDone +
    vrDone +
    shinraSimDone +
    colosseumDone +
    beastBgDone +
    weaponsDone +
    bestiaryDone;
  const overallDone = hasSystemAchievements ? baseDone + coreAchDone : baseDone;
  const overallTotal = GUIDE_CHECKLIST_IDS.length - (hasSystemAchievements ? 1 : ALL_ACHIEVEMENT_IDS.length);

  return {
    stepsDone,
    stepsTotal: ALL_STEP_IDS.length,
    jobsDone,
    jobsTotal: ALL_JOB_IDS.length,
    protoDone,
    protoTotal: ALL_PROTO_IDS.length,
    excDone,
    excTotal: ALL_EXC_IDS.length,
    moogleDone,
    moogleTotal: ALL_MOOGLE_IDS.length,
    classifiedDone,
    classifiedTotal: ALL_CLASSIFIED_IDS.length,
    regionalIntelDone,
    regionalIntelTotal: ALL_REGIONAL_INTEL_IDS.length,
    worldIntelDone,
    worldIntelTotal,
    datesDone,
    datesTotal: ALL_DATE_IDS.length,
    troveDone,
    troveTotal: ALL_TROVE_IDS.length,
    pianoDone,
    pianoTotal: ALL_PIANO_IDS.length,
    qbCardsDone,
    qbCardsTotal: ALL_QB_CARD_IDS.length,
    manuscriptsDone,
    manuscriptsTotal: ALL_MANUSCRIPT_IDS.length,
    vrDone,
    vrTotal: ALL_VR_IDS.length,
    shinraSimDone,
    shinraSimTotal: ALL_SHINRA_SIM_IDS.length,
    colosseumDone,
    colosseumTotal: ALL_COLOSSEUM_IDS.length,
    beastBgDone,
    beastBgTotal: ALL_BEAST_BG_IDS.length,
    weaponsDone,
    weaponsTotal: ALL_WEAPON_IDS.length,
    bestiaryDone,
    bestiaryTotal: ALL_BESTIARY_IDS.length,
    platformAchDone,
    platformAchTotal,
    platformAchPercent: calcProgressPercent(platformAchDone, platformAchTotal),
    hasSystemAchievements,
    chocoboStopsDone: countDone(ALL_CHOCOBO_STOP_IDS, checked),
    cachesDone: countDone(ALL_CACHE_IDS, checked),
    perfectJobsDone: countDone(ALL_PERFECT_JOB_IDS, checked),
    hardChaptersDone: countDone(ALL_HARD_CHAPTER_IDS, checked),
    overallDone,
    overallTotal,
    overallPercent: calcProgressPercent(overallDone, overallTotal),
  };
}

export interface PlaystyleProgressSummary {
  mode: PlaystyleMode;
  label: string;
  scopeDescription: string;
  done: number;
  total: number;
  percent: number;
  stepsDone: number;
  stepsTotal: number;
}

export function getPlaystyleProgressSummary(
  checked: Record<string, true>,
  platform: GuidePlatform,
  mode: PlaystyleMode,
): PlaystyleProgressSummary {
  const hasSystemAchievements = platform !== 'switch2';

  if (mode === 'story') {
    const stepsDone = countDone(STORY_MODE_STEP_IDS, checked);
    const storyAchDone = hasSystemAchievements ? countDone(STORY_ACHIEVEMENT_IDS, checked) : 0;
    const done = stepsDone + storyAchDone;
    const total =
      STORY_MODE_STEP_IDS.length + (hasSystemAchievements ? STORY_ACHIEVEMENT_IDS.length : 0);
    return {
      mode,
      label: 'Story / Casual · Zero Missables',
      scopeDescription: hasSystemAchievements
        ? `${STORY_MODE_STEP_IDS.length} story steps and ${STORY_ACHIEVEMENT_IDS.length} chapter trophies. Includes reminders for what to do before moving on.`
        : `${STORY_MODE_STEP_IDS.length} story steps, with reminders for what to do before moving on.`,
      done,
      total,
      percent: calcProgressPercent(done, total),
      stepsDone,
      stepsTotal: STORY_MODE_STEP_IDS.length,
    };
  }

  if (mode === 'platinum') {
    const baseDone = countDone(PLATINUM_BASE_IDS, checked);
    const coreAchDone = hasSystemAchievements ? countDone(CORE_ACHIEVEMENT_IDS, checked) : 0;
    const done = baseDone + coreAchDone;
    const total =
      PLATINUM_BASE_IDS.length + (hasSystemAchievements ? CORE_ACHIEVEMENT_IDS.length : 0);
    return {
      mode,
      label: hasSystemAchievements ? 'Platinum / Trophies' : 'Core Completion',
      scopeDescription:
        'All 32 route steps, 169 World Intel, 36 Odd Jobs, 88 Trove, 6 Dorian Piano sheets, 108 VR & Arena bouts, and 49 Weapons (excludes 230 Assess, 112 Manuscripts, 145 Cards & bonus Play Log extras).',
      done,
      total,
      percent: calcProgressPercent(done, total),
      stepsDone: countDone(ALL_STEP_IDS, checked),
      stepsTotal: ALL_STEP_IDS.length,
    };
  }

  const full = getProgressSummary(checked, platform);
  return {
    mode: '100%',
    label: 'True 100%',
    scopeDescription:
      'Every guide milestone including 230/230 Enemy Intel Assessed, 112/112 Manuscripts, 145/145 Queen\'s Blood Cards, all 6 Dates & all 8 Piano Sheets.',
    done: full.overallDone,
    total: full.overallTotal,
    percent: full.overallPercent,
    stepsDone: full.stepsDone,
    stepsTotal: full.stepsTotal,
  };
}
