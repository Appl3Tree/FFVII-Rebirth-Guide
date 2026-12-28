// Strictly ZERO runtime imports so core entry chunk & storage.ts stay lightweight.
import type { GuidePlatform } from '../types/guide';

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
export const ALL_JOB_IDS: readonly string[] = numberedIds('job', 36, 2);
export const ALL_PROTO_IDS: readonly string[] = numberedIds('proto', 28, 2);
export const ALL_EXC_IDS: readonly string[] = numberedIds('exc', 10, 2);
export const ALL_MOOGLE_IDS: readonly string[] = numberedIds('mog', 7, 2);
export const ALL_CLASSIFIED_IDS: readonly string[] = numberedIds('cls', 6, 2);
export const ALL_TROVE_IDS: readonly string[] = numberedIds('trove', 88, 2);
export const ALL_PIANO_IDS: readonly string[] = numberedIds('piano', 8, 2);
export const ALL_MANUSCRIPT_IDS: readonly string[] = numberedIds('ms', 112, 3);
export const ALL_VR_IDS: readonly string[] = numberedIds('vr', 56, 2);
export const ALL_SHINRA_SIM_IDS: readonly string[] = numberedIds('sm', 8, 2);
export const ALL_WEAPON_IDS: readonly string[] = numberedIds('wpn', 49, 2);
export const ALL_BESTIARY_IDS: readonly string[] = numberedIds('ei', 230, 3);
export const ALL_ACHIEVEMENT_IDS: readonly string[] = numberedIds('ach', 61, 2);

// Core achievements excluding Platinum wrapper (ach-01 The Planet's Hope)
export const CORE_ACHIEVEMENT_IDS: readonly string[] = ALL_ACHIEVEMENT_IDS.slice(1); // 60

// 32+36+28+10+7+6+88+8+112+56+8+49+230+61 = 731 trackable IDs (<= 800 Firestore cap!)
export const ALL_TRACKABLE_IDS: readonly string[] = [
  ...ALL_STEP_IDS,
  ...ALL_JOB_IDS,
  ...ALL_PROTO_IDS,
  ...ALL_EXC_IDS,
  ...ALL_MOOGLE_IDS,
  ...ALL_CLASSIFIED_IDS,
  ...ALL_TROVE_IDS,
  ...ALL_PIANO_IDS,
  ...ALL_MANUSCRIPT_IDS,
  ...ALL_VR_IDS,
  ...ALL_SHINRA_SIM_IDS,
  ...ALL_WEAPON_IDS,
  ...ALL_BESTIARY_IDS,
  ...ALL_ACHIEVEMENT_IDS,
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
  troveDone: number;
  troveTotal: number;
  pianoDone: number;
  pianoTotal: number;
  manuscriptsDone: number;
  manuscriptsTotal: number;
  vrDone: number;
  vrTotal: number;
  shinraSimDone: number;
  shinraSimTotal: number;
  weaponsDone: number;
  weaponsTotal: number;
  bestiaryDone: number;
  bestiaryTotal: number;
  platformAchDone: number;
  platformAchTotal: number;
  platformAchPercent: number;
  hasSystemAchievements: boolean;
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
  const troveDone = countDone(ALL_TROVE_IDS, checked);
  const pianoDone = countDone(ALL_PIANO_IDS, checked);
  const manuscriptsDone = countDone(ALL_MANUSCRIPT_IDS, checked);
  const vrDone = countDone(ALL_VR_IDS, checked);
  const shinraSimDone = countDone(ALL_SHINRA_SIM_IDS, checked);
  const weaponsDone = countDone(ALL_WEAPON_IDS, checked);
  const bestiaryDone = countDone(ALL_BESTIARY_IDS, checked);

  const hasSystemAchievements = platform !== 'switch2';
  const coreAchDone = countDone(CORE_ACHIEVEMENT_IDS, checked);
  const platDone = checked['ach-01'] ? 1 : 0;
  const platformAchDone = coreAchDone + platDone;
  const platformAchTotal = ALL_ACHIEVEMENT_IDS.length; // 61

  // Overall excludes ach-01 Platinum wrapper (730 concrete milestones)
  const overallDone =
    stepsDone +
    jobsDone +
    protoDone +
    excDone +
    moogleDone +
    classifiedDone +
    troveDone +
    pianoDone +
    manuscriptsDone +
    vrDone +
    shinraSimDone +
    weaponsDone +
    bestiaryDone +
    coreAchDone;
  const overallTotal = ALL_TRACKABLE_IDS.length - 1; // 730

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
    troveDone,
    troveTotal: ALL_TROVE_IDS.length,
    pianoDone,
    pianoTotal: ALL_PIANO_IDS.length,
    manuscriptsDone,
    manuscriptsTotal: ALL_MANUSCRIPT_IDS.length,
    vrDone,
    vrTotal: ALL_VR_IDS.length,
    shinraSimDone,
    shinraSimTotal: ALL_SHINRA_SIM_IDS.length,
    weaponsDone,
    weaponsTotal: ALL_WEAPON_IDS.length,
    bestiaryDone,
    bestiaryTotal: ALL_BESTIARY_IDS.length,
    platformAchDone,
    platformAchTotal,
    platformAchPercent: calcProgressPercent(platformAchDone, platformAchTotal),
    hasSystemAchievements,
    overallDone,
    overallTotal,
    overallPercent: calcProgressPercent(overallDone, overallTotal),
  };
}
