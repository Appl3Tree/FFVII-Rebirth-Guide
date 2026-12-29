import { useCallback, useEffect, useState } from 'react';
import {
  COMPANION_STORAGE_KEY,
  parseCompanionState,
  readCompanionState,
  writeCompanionState,
  type CompanionState,
} from '../lib/companionStorage';
import type { PlaystyleMode } from '../types/guide';

type Listener = () => void;

const listeners = new Set<Listener>();
let cachedState: CompanionState | null = null;

function getSnapshot(): CompanionState {
  if (cachedState === null) {
    cachedState = readCompanionState();
  }
  return cachedState;
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener();
  }
}

function areRecordKeysEqual(a: Record<string, true>, b: Record<string, true>): boolean {
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (let i = 0; i < aKeys.length; i += 1) {
    if (!Object.prototype.hasOwnProperty.call(b, aKeys[i]!)) return false;
  }
  return true;
}

function applyPatch(patch: Partial<Omit<CompanionState, 'updatedAt'>>): void {
  const prev = getSnapshot();
  const nextBase: CompanionState = parseCompanionState({
    ...prev,
    ...patch,
    updatedAt: prev.updatedAt,
  });
  if (
    nextBase.playstyle === prev.playstyle &&
    nextBase.focusMode === prev.focusMode &&
    nextBase.currentLabel === prev.currentLabel &&
    nextBase.nextCutoff === prev.nextCutoff &&
    areRecordKeysEqual(nextBase.gatePickups, prev.gatePickups)
  ) {
    return;
  }
  const next: CompanionState = {
    ...nextBase,
    updatedAt: new Date().toISOString(),
  };
  cachedState = next;
  writeCompanionState(next);
  notifyListeners();
}

let storageListenerCount = 0;

function handleWindowStorage(event: StorageEvent): void {
  if (event.key !== COMPANION_STORAGE_KEY) return;
  const prev = cachedState;
  let parsed: CompanionState;
  try {
    parsed = event.newValue
      ? parseCompanionState(JSON.parse(event.newValue))
      : readCompanionState();
  } catch {
    parsed = readCompanionState();
  }
  if (prev && areRecordKeysEqual(prev.gatePickups, parsed.gatePickups)) {
    parsed = { ...parsed, gatePickups: prev.gatePickups };
  }
  if (
    prev &&
    prev.playstyle === parsed.playstyle &&
    prev.focusMode === parsed.focusMode &&
    prev.gatePickups === parsed.gatePickups
  ) {
    // Ignore telemetry-only cross-tab writes so two open tabs with different focus cursors never ping-pong
    return;
  }
  cachedState = parsed;
  notifyListeners();
}

export interface CompanionModeApi {
  companion: CompanionState;
  playstyle: PlaystyleMode;
  focusMode: boolean;
  gatePickups: Record<string, true>;
  setPlaystyle: (mode: PlaystyleMode) => void;
  setFocusMode: (enabled: boolean) => void;
  toggleFocusMode: () => void;
  toggleGatePickup: (pickupId: string) => void;
  setCompanionTelemetry: (currentLabel: string, nextCutoff: string) => void;
}

/**
 * Local-only companion preferences stored strictly outside GuideSyncEngine / Firestore
 * under `ff-guides:companion:ff7-rebirth`, with same-tab & cross-tab storage sync.
 */
export function useCompanionMode(): CompanionModeApi {
  const [companion, setCompanion] = useState<CompanionState>(() => getSnapshot());

  useEffect(() => {
    const sync = () => setCompanion(getSnapshot());
    listeners.add(sync);
    if (typeof window !== 'undefined') {
      if (storageListenerCount === 0) {
        window.addEventListener('storage', handleWindowStorage);
      }
      storageListenerCount += 1;
    }
    return () => {
      listeners.delete(sync);
      if (typeof window !== 'undefined') {
        storageListenerCount = Math.max(0, storageListenerCount - 1);
        if (storageListenerCount === 0) {
          window.removeEventListener('storage', handleWindowStorage);
        }
      }
    };
  }, []);

  const setPlaystyle = useCallback((mode: PlaystyleMode) => {
    applyPatch({ playstyle: mode });
  }, []);

  const setFocusMode = useCallback((enabled: boolean) => {
    applyPatch({ focusMode: enabled });
  }, []);

  const toggleFocusMode = useCallback(() => {
    applyPatch({ focusMode: !getSnapshot().focusMode });
  }, []);

  const toggleGatePickup = useCallback((pickupId: string) => {
    const prev = getSnapshot().gatePickups;
    const nextPickups: Record<string, true> = { ...prev };
    if (Object.prototype.hasOwnProperty.call(nextPickups, pickupId)) {
      delete nextPickups[pickupId];
    } else {
      nextPickups[pickupId] = true;
    }
    applyPatch({ gatePickups: nextPickups });
  }, []);

  const setCompanionTelemetry = useCallback((currentLabel: string, nextCutoff: string) => {
    applyPatch({ currentLabel, nextCutoff });
  }, []);

  return {
    companion,
    playstyle: companion.playstyle,
    focusMode: companion.focusMode,
    gatePickups: companion.gatePickups,
    setPlaystyle,
    setFocusMode,
    toggleFocusMode,
    toggleGatePickup,
    setCompanionTelemetry,
  };
}
