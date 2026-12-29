import { GUIDE_SLUG } from './guideIdentity';
import type { PlaystyleMode, PreCutoffGate, PreCutoffRoutePickup } from '../types/guide';

export const COMPANION_STORAGE_KEY = `ff-guides:companion:${GUIDE_SLUG}`;

export interface CompanionState {
  playstyle: PlaystyleMode;
  focusMode: boolean;
  currentLabel: string;
  nextCutoff: string;
  updatedAt: string;
  gatePickups: Record<string, true>;
}

export const DEFAULT_COMPANION_STATE: CompanionState = {
  playstyle: '100%',
  focusMode: false,
  currentLabel: '',
  nextCutoff: '',
  updatedAt: '',
  gatePickups: {},
};

const SAFE_GATE_PICKUP_KEY = /^[a-z0-9][a-z0-9_:-]{0,63}$/;
const MAX_GATE_PICKUPS = 200;

const VALID_PLAYSTYLES: Readonly<Record<PlaystyleMode, true>> = {
  story: true,
  platinum: true,
  '100%': true,
};

export function isValidPlaystyleMode(value: unknown): value is PlaystyleMode {
  return (
    typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(VALID_PLAYSTYLES, value)
  );
}

function sanitizeGatePickups(raw: unknown): Record<string, true> {
  const out: Record<string, true> = {};
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return out;
  let count = 0;
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (
      val !== true ||
      !SAFE_GATE_PICKUP_KEY.test(key) ||
      key === '__proto__' ||
      key === 'constructor' ||
      key === 'prototype'
    ) {
      continue;
    }
    if (count >= MAX_GATE_PICKUPS) break;
    out[key] = true;
    count += 1;
  }
  return out;
}

export function parseCompanionState(raw: unknown): CompanionState {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ...DEFAULT_COMPANION_STATE, gatePickups: {} };
  }
  const rec = raw as Record<string, unknown>;
  return {
    playstyle: isValidPlaystyleMode(rec.playstyle)
      ? rec.playstyle
      : DEFAULT_COMPANION_STATE.playstyle,
    focusMode: typeof rec.focusMode === 'boolean' ? rec.focusMode : false,
    currentLabel: typeof rec.currentLabel === 'string' ? rec.currentLabel.slice(0, 240) : '',
    nextCutoff: typeof rec.nextCutoff === 'string' ? rec.nextCutoff.slice(0, 240) : '',
    updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt.slice(0, 64) : '',
    gatePickups: sanitizeGatePickups(rec.gatePickups),
  };
}

export interface PreCutoffGateStatus {
  remainingTrackedIds: string[];
  remainingPickups: PreCutoffRoutePickup[];
  remainingCount: number;
  doneCount: number;
  totalCount: number;
  safeToAdvance: boolean;
}

/**
 * Evaluates a Pre-Cutoff Gate across BOTH canonical tracked IDs and checkable route pickups.
 * Guarantees zero false "Safe to Advance" states: `safeToAdvance` is true ONLY when every
 * tracked ID AND every route pickup before the cutoff is checked.
 */
export function evaluatePreCutoffGate(
  gate: PreCutoffGate,
  checked: Record<string, true>,
  gatePickups: Record<string, true>,
): PreCutoffGateStatus {
  const remainingTrackedIds = gate.trackedCheckIds.filter(
    (id) => !Object.prototype.hasOwnProperty.call(checked, id),
  );
  const pickups = gate.routePickups ?? [];
  const remainingPickups = pickups.filter(
    (pickup) => !Object.prototype.hasOwnProperty.call(gatePickups, pickup.id),
  );
  const totalCount = gate.trackedCheckIds.length + pickups.length;
  const remainingCount = remainingTrackedIds.length + remainingPickups.length;
  return {
    remainingTrackedIds,
    remainingPickups,
    remainingCount,
    doneCount: totalCount - remainingCount,
    totalCount,
    safeToAdvance: remainingCount === 0,
  };
}

export function readCompanionState(storage?: Pick<Storage, 'getItem'> | null): CompanionState {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) return { ...DEFAULT_COMPANION_STATE, gatePickups: {} };
    const raw = target.getItem(COMPANION_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_COMPANION_STATE, gatePickups: {} };
    return parseCompanionState(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_COMPANION_STATE, gatePickups: {} };
  }
}

export function writeCompanionState(
  next: CompanionState,
  storage?: Pick<Storage, 'setItem'> | null,
): boolean {
  try {
    const target =
      storage !== undefined
        ? storage
        : typeof window !== 'undefined'
          ? window.localStorage
          : null;
    if (!target) return false;
    const sanitized = parseCompanionState(next);
    target.setItem(COMPANION_STORAGE_KEY, JSON.stringify(sanitized));
    return true;
  } catch {
    return false;
  }
}
