import { describe, expect, it, vi } from 'vitest';
import {
  ACCESSORIES,
  ARMOR,
  ITEMS,
  MATERIA,
  SHOPS,
  WEAPONS,
} from '../src/data/arsenalTransmuterShops';
import { CRITICAL_WATCHPOINTS } from '../src/data/chapterMeta';
import {
  ALL_TRACKABLE_IDS,
  getPlaystyleProgressSummary,
  getProgressSummary,
  STORY_MODE_STEP_IDS,
} from '../src/data/progressIds';
import { STORY_WALKTHROUGH } from '../src/data/storyWalkthrough';
import { WEAPON_MANUSCRIPTS } from '../src/data/troveMinigamesSim';
import { matchesScope } from '../src/components/ui/scopeUtils';
import { ALL_SCOPES } from '../src/lib/storage';
import {
  getEffectiveActiveScopes,
  getVisibleScopesForChapter,
  isStoryCleared,
  shouldShowPostgameDetails,
  toggleVisibleScope,
} from '../src/lib/walkthroughVisibility';
import {
  COMPANION_STORAGE_KEY,
  DEFAULT_COMPANION_STATE,
  evaluatePreCutoffGate,
  parseCompanionState,
  readCompanionState,
  writeCompanionState,
} from '../src/lib/companionStorage';
import {
  createDefaultState,
  hashPersistedState,
  parsePersistedState,
  toCloudPreferences,
} from '../src/lib/storage';
import {
  GuideSyncEngine,
  type CloudSyncAdapter,
  type ConditionalWriteResult,
} from '../src/lib/syncEngine';
import type { GuidePersistedState } from '../src/types/guide';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => (map.has(key) ? map.get(key)! : null),
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, String(value));
    },
  };
}

describe('Phase 5 Companion Storage & Strict Cloud Sync Isolation', () => {
  it('stores playstyle and focusMode exclusively in ff-guides:companion:ff7-rebirth and never lets cloud load, adoption, merge, or sign-out overwrite them', async () => {
    expect(COMPANION_STORAGE_KEY).toBe('ff-guides:companion:ff7-rebirth');

    const storage = createMemoryStorage();
    const savedOk = writeCompanionState(
      {
        playstyle: 'story',
        focusMode: true,
        currentLabel: 'Ch. 4 · Step 7: Upper Junon Parade',
        nextCutoff: 'Before You Leave Upper Junon (11 remaining)',
        updatedAt: '2026-12-29T00:00:00.000Z',
        gatePickups: { 'step-07:acc-35': true, 'step-19:acc-61': true },
      },
      storage,
    );
    expect(savedOk).toBe(true);

    // Wire a full GuideSyncEngine with existing cloud progress & default cloud preferences
    const cloudDoc = parsePersistedState({
      checked: { 'step-01': true, 'step-02': true, 'trove-07': true },
      notes: { 'walkthrough-notes': 'Cloud note from PS5 session' },
      preferences: {
        spoilerSafe: true,
        theme: 'light',
        platform: 'ps5pro',
        activeChapter: 4,
      },
    });
    const cloudStore = new Map<string, GuidePersistedState>([['u-companion', cloudDoc]]);
    const localStates = new Map<string, GuidePersistedState>();
    let current = parsePersistedState({ checked: { 'step-06': true } });

    const adapter: CloudSyncAdapter = {
      readCloud: async (uid) => {
        const doc = cloudStore.get(uid);
        return doc ? parsePersistedState(structuredClone(doc)) : null;
      },
      writeCloudConditional: async (uid, nextState, expectedRemoteHash): Promise<ConditionalWriteResult> => {
        const remote = cloudStore.get(uid) ?? null;
        const remoteHash = remote ? hashPersistedState(remote) : null;
        const nextHash = hashPersistedState(nextState);
        if (remoteHash === nextHash) return { status: 'saved', hash: nextHash };
        if (remoteHash !== expectedRemoteHash) {
          return {
            status: 'conflict',
            remoteState: remote ? parsePersistedState(structuredClone(remote)) : createDefaultState(),
            remoteHash,
          };
        }
        cloudStore.set(uid, parsePersistedState(structuredClone(nextState)));
        return { status: 'saved', hash: nextHash };
      },
      readLocal: (uid) => {
        const key = uid ?? '__guest__';
        const val = localStates.get(key);
        return val ? parsePersistedState(structuredClone(val)) : createDefaultState();
      },
      hasLocalRecord: (uid) => localStates.has(uid ?? '__guest__'),
      writeLocal: (uid, next) => {
        localStates.set(uid ?? '__guest__', parsePersistedState(structuredClone(next)));
        return true;
      },
      clearLocal: (uid) => {
        localStates.delete(uid ?? '__guest__');
      },
    };

    const engine = new GuideSyncEngine(current, adapter, {
      onStateChange: (next) => {
        current = next;
      },
      onStatusChange: () => {},
      onErrorChange: () => {},
      onConflictChange: () => {},
    });

    // 1. Signed-in reload encounters conflict between guest edit and cloud doc
    engine.setLocalState(current, true);
    await engine.handleAuthChange('u-companion');
    expect(readCompanionState(storage).playstyle).toBe('story');
    expect(readCompanionState(storage).focusMode).toBe(true);

    // 2. Explicitly adopting cloud state MUST NOT overwrite local playstyle, focusMode, or gatePickups
    await engine.resolveConflict('cloud');
    expect(current.checked).toEqual(cloudDoc.checked);
    expect(readCompanionState(storage)).toMatchObject({
      playstyle: 'story',
      focusMode: true,
      gatePickups: { 'step-07:acc-35': true, 'step-19:acc-61': true },
    });

    // 3. Cloud preferences payload strictly preserves the 8 firestore.rules allowlisted keys (zero playstyle/focusMode)
    const cloudPrefs = toCloudPreferences(current.preferences);
    const allowedPrefKeys: Record<string, true> = {
      spoilerSafe: true,
      theme: true,
      platform: true,
      reviewedWatchpoints: true,
      activeChapter: true,
      routeBookmark: true,
      hideCompleted: true,
      activeScopes: true,
    };
    for (const key of Object.keys(cloudPrefs)) {
      expect(
        Object.prototype.hasOwnProperty.call(allowedPrefKeys, key),
        `Unexpected cloud preference key "${key}"`,
      ).toBe(true);
    }
    expect(cloudPrefs).not.toHaveProperty('playstyle');
    expect(cloudPrefs).not.toHaveProperty('focusMode');
    expect(cloudPrefs).not.toHaveProperty('gatePickups');

    // 4. Changing local companion mode does NOT alter hashPersistedState
    const hashBefore = hashPersistedState(current);
    writeCompanionState(
      { ...readCompanionState(storage), playstyle: 'platinum', focusMode: false },
      storage,
    );
    expect(hashPersistedState(current)).toBe(hashBefore);

    // 5. Local mutation + cloud write + sign-out preserves companion preferences untouched
    engine.setLocalState(
      parsePersistedState({ ...current, checked: { ...current.checked, 'wpn-03': true } }),
      true,
    );
    await engine.drainCloudWrites();
    await engine.handleAuthChange(null);
    expect(readCompanionState(storage)).toMatchObject({
      playstyle: 'platinum',
      focusMode: false,
    });
  });

  it('sanitizes malformed companion payloads and gracefully handles storage errors', () => {
    expect(parseCompanionState(null)).toEqual(DEFAULT_COMPANION_STATE);
    expect(
      parseCompanionState({
        playstyle: 'speedrun',
        focusMode: 'yes',
        currentLabel: 123,
        nextCutoff: null,
      }),
    ).toEqual(DEFAULT_COMPANION_STATE);

    const brokenStorage: Pick<Storage, 'getItem' | 'setItem'> = {
      getItem: () => '{bad json',
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(readCompanionState(brokenStorage)).toEqual(DEFAULT_COMPANION_STATE);
    expect(writeCompanionState(DEFAULT_COMPANION_STATE, brokenStorage)).toBe(false);
  });

  it('loads without a crash when the browser blocks access to localStorage itself', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new DOMException('Browser storage blocked', 'SecurityError');
      },
    });
    try {
      expect(readCompanionState()).toEqual(DEFAULT_COMPANION_STATE);
      expect(writeCompanionState(DEFAULT_COMPANION_STATE)).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('Phase 5 Playstyle Progress, Pre-Cutoff Gates, Shops & Recovery Status', () => {
  it('recalculates completion % and counts dynamically across Story, Platinum, and True 100% modes', () => {
    const emptyStoryPs5 = getPlaystyleProgressSummary({}, 'ps5', 'story');
    expect(emptyStoryPs5.total).toBe(36); // 21 main-story steps, the departure check, and 14 story trophies
    expect(emptyStoryPs5.done).toBe(0);
    expect(emptyStoryPs5.percent).toBe(0);

    const emptyStorySwitch = getPlaystyleProgressSummary({}, 'switch2', 'story');
    expect(emptyStorySwitch.total).toBe(22);

    const emptyPlatPs5 = getPlaystyleProgressSummary({}, 'ps5', 'platinum');
    expect(emptyPlatPs5.total).toBe(548); // 488 base Platinum + 60 core trophies
    expect(getPlaystyleProgressSummary({}, 'switch2', 'platinum').total).toBe(488);

    // True 100% matches getProgressSummary 1:1
    const allChecked: Record<string, true> = {};
    for (const id of ALL_TRACKABLE_IDS) {
      if (id !== 'ach-01') allChecked[id] = true;
    }
    const full100 = getPlaystyleProgressSummary(allChecked, 'ps5', '100%');
    const legacyFull = getProgressSummary(allChecked, 'ps5');
    expect(full100.done).toBe(legacyFull.overallDone);
    expect(full100.total).toBe(legacyFull.overallTotal);
    expect(full100.percent).toBe(100);

    // Story excludes optional grinds, but the last full-party departure check is still shown and counted.
    const storyDone: Record<string, true> = {};
    for (const id of STORY_MODE_STEP_IDS) storyDone[id] = true;
    for (let i = 2; i <= 15; i += 1) {
      storyDone[`ach-${String(i).padStart(2, '0')}`] = true;
    }
    expect(getPlaystyleProgressSummary(storyDone, 'ps5', 'story')).toMatchObject({
      done: 36,
      total: 36,
      percent: 100,
    });
    expect(getPlaystyleProgressSummary(storyDone, 'ps5', 'platinum').percent).toBeLessThan(100);
    expect(getPlaystyleProgressSummary(storyDone, 'ps5', '100%').percent).toBeLessThan(100);
  });

  it('includes Upper Junon, Crow\'s Nest, and Shinra-8 shops, step-06 crater Level Boost Materia, live Pre-Cutoff Gates, and Recovery badges', () => {
    const shopIds = new Set(SHOPS.map((s) => s.id));
    expect(shopIds.has('shop-26')).toBe(true);
    expect(shopIds.has('shop-27')).toBe(true);
    expect(shopIds.has('shop-28')).toBe(true);

    const upperJunon = SHOPS.find((s) => s.id === 'shop-27')!;
    expect(upperJunon.name).toContain("Cecilia's of Junon");
    expect(upperJunon.name).toContain('The Full Arsenal');
    expect(upperJunon.name).toContain('The Glabrescent');

    const step06 = STORY_WALKTHROUGH.find((s) => s.id === 'step-06')!;
    expect(step06.objectives.join(' ')).toMatch(/Level Boost Materia.*Buffeted Cape Tower/i);

    // Verify required live Pre-Cutoff Gates enforce the Gate Release Invariant:
    // NEVER report Safe to Advance while any route pickup (Upper Junon gear, Hall of Diversion relics, etc.) is unchecked!
    const allCatalogIds = new Set([
      ...ARMOR.map((a) => a.id),
      ...ACCESSORIES.map((a) => a.id),
      ...MATERIA.map((m) => m.id),
      ...ITEMS.map((it) => it.id),
    ]);

    for (const stepId of ['step-07', 'step-08', 'step-09', 'step-17', 'step-19', 'step-21', 'step-24', 'step-23', 'step-27']) {
      const step = STORY_WALKTHROUGH.find((s) => s.id === stepId)!;
      expect(step.preCutoffGate, `Missing preCutoffGate on ${stepId}`).toBeDefined();
      const gate = step.preCutoffGate!;
      expect(gate.routePickups?.length ?? 0, `Expected checkable routePickups on ${stepId}`).toBeGreaterThan(0);

      // Checking ONLY trackedCheckIds must NOT falsely mark gate Safe to Advance while routePickups remain unchecked
      const trackedOnly: Record<string, true> = {};
      for (const id of gate.trackedCheckIds) trackedOnly[id] = true;
      const partialStatus = evaluatePreCutoffGate(gate, trackedOnly, {});
      expect(partialStatus.remainingTrackedIds).toHaveLength(0);
      expect(partialStatus.remainingPickups.length).toBe(gate.routePickups!.length);
      expect(partialStatus.safeToAdvance).toBe(false);

      // Checking BOTH trackedCheckIds AND all routePickups flips Safe to Advance cleanly
      const allPickups: Record<string, true> = {};
      for (const pickup of gate.routePickups!) {
        allPickups[pickup.id] = true;
        if (pickup.catalogId) {
          expect(allCatalogIds.has(pickup.catalogId), `Invalid catalogId "${pickup.catalogId}" on ${stepId}`).toBe(true);
        }
      }
      const clearStatus = evaluatePreCutoffGate(gate, trackedOnly, allPickups);
      expect(clearStatus.remainingCount).toBe(0);
      expect(clearStatus.safeToAdvance).toBe(true);
    }

    // Spot-check Upper Junon gear (Survival Vest, Speed Demon Keychain) and all 6 Hall of Diversion relics are checkable
    const step07Gate = STORY_WALKTHROUGH.find((s) => s.id === 'step-07')!.preCutoffGate!;
    expect(step07Gate.routePickups?.some((p) => p.catalogId === 'acc-35')).toBe(true);
    const step08Gate = STORY_WALKTHROUGH.find((s) => s.id === 'step-08')!.preCutoffGate!;
    expect(step08Gate.routePickups?.some((p) => p.catalogId === 'acc-67')).toBe(true);
    const step19Gate = STORY_WALKTHROUGH.find((s) => s.id === 'step-19')!.preCutoffGate!;
    expect(step19Gate.trackedCheckIds).toContain('wpn-34'); // Relic 6/6: Mystic Collar
    for (const relicCatalogId of ['itm-93', 'itm-59', 'acc-61', 'mat-20', 'itm-75']) {
      expect(
        step19Gate.routePickups?.some((p) => p.catalogId === relicCatalogId),
        `Missing Hall of Diversion relic "${relicCatalogId}" in step-19 gate`,
      ).toBe(true);
    }

    // Verify every watchpoint carries an explicit recoveryStatus
    for (const wp of CRITICAL_WATCHPOINTS) {
      expect(['chapter-select', 'playthrough-lock-in', 'permanent']).toContain(wp.recoveryStatus);
      expect(wp.recoveryNote.trim().length).toBeGreaterThan(0);
    }
  });

  it('includes the mandatory ranch visit in the story route before the swamp crossing', () => {
    const ranch = STORY_MODE_STEP_IDS.indexOf('step-03');
    expect(STORY_MODE_STEP_IDS.slice(ranch - 1, ranch + 2)).toEqual(['step-02', 'step-03', 'step-04']);
  });

  it('allows reporting for the parade after recruiting and photographing the squads, without waiting for parade rewards', () => {
    const beforeParade = STORY_WALKTHROUGH.find((step) => step.id === 'step-07')!.preCutoffGate!;
    const beforeBoarding = STORY_WALKTHROUGH.find((step) => step.id === 'step-08')!.preCutoffGate!;
    const pickups = Object.fromEntries(beforeParade.routePickups!.map(({ id }) => [id, true] as const));
    const checked = { 'trove-88': true, 'ach-44': true } as const;

    expect(evaluatePreCutoffGate(beforeParade, checked, pickups).safeToAdvance).toBe(true);
    expect(evaluatePreCutoffGate(beforeBoarding, checked, pickups).remainingTrackedIds).toEqual(
      expect.arrayContaining(['trove-07', 'trove-08', 'ach-45']),
    );
  });

  it('allows Chapter 13 to start before the late Corel Protorelic sites open', () => {
    const beforeCid = STORY_WALKTHROUGH.find((step) => step.id === 'step-23')!.preCutoffGate!;
    const beforeNorthwood = STORY_WALKTHROUGH.find((step) => step.id === 'step-27')!.preCutoffGate!;
    const deferred = ['proto-11', 'proto-12', 'ei-177', 'ei-178', 'ei-179'];
    for (const id of deferred) expect(beforeCid.trackedCheckIds).not.toContain(id);
    expect(beforeNorthwood.trackedCheckIds).toEqual(expect.arrayContaining(deferred));
    expect(STORY_MODE_STEP_IDS).toContain('step-23');
  });

  it('allows resting after pre-date affinity checks while keeping Loveless rewards on the walkthrough checklist', () => {
    const date = STORY_WALKTHROUGH.find((step) => step.id === 'step-24')!;
    const affinityReady = { 'step-24:yuffie-red-affinity': true, 'step-24:affinity-ready': true } as const;

    expect(evaluatePreCutoffGate(date.preCutoffGate!, {}, affinityReady).safeToAdvance).toBe(true);
    expect([...(date.linkedTroveIds ?? []), ...(date.linkedAchievementIds ?? [])]).toEqual(
      expect.arrayContaining(['trove-37', 'trove-38', 'trove-39', 'trove-40', 'trove-41', 'trove-42', 'trove-43', 'ach-47']),
    );
  });

  it('filters hidden hard-mode scopes and Hard-Only manuscripts before story clear while keeping vendor fallbacks', () => {
    expect(isStoryCleared({})).toBe(false);
    expect(isStoryCleared({ 'step-29': true })).toBe(true);
    expect(isStoryCleared({ 'ach-15': true })).toBe(true);
    expect(shouldShowPostgameDetails(1, false)).toBe(false);
    expect(shouldShowPostgameDetails(30, false)).toBe(true);
    expect(shouldShowPostgameDetails(1, true)).toBe(true);

    expect(getVisibleScopesForChapter(1, false)).toEqual(['main-story']);
    expect(getVisibleScopesForChapter(2, false)).not.toContain('hard-mode');
    expect(getVisibleScopesForChapter(2, false)).not.toContain('vr-superboss');
    expect(getVisibleScopesForChapter(13, false)).toContain('vr-superboss');
    expect(getVisibleScopesForChapter(13, false)).not.toContain('hard-mode');
    expect(getVisibleScopesForChapter(2, true)).toEqual(ALL_SCOPES);

    // Unchecking main-story on Chapter 2 must NOT keep hard-mode-tagged step-04 matching via hidden 'hard-mode'.
    const withoutMainStory = ALL_SCOPES.filter((scope) => scope !== 'main-story');
    const effectiveCh2 = getEffectiveActiveScopes(2, false, withoutMainStory);
    expect(effectiveCh2).not.toContain('hard-mode');
    const step04 = STORY_WALKTHROUGH.find((step) => step.id === 'step-04')!;
    expect(matchesScope(step04.scopes, effectiveCh2)).toBe(false);

    // Toggling a visible chip when only hidden postgame scopes were previously active turns that chip off immediately.
    const visibleCh2 = getVisibleScopesForChapter(2, false);
    const toggledFromHidden = toggleVisibleScope(['hard-mode'], visibleCh2, 'main-story');
    expect(toggledFromHidden).toContain('hard-mode');
    expect(getEffectiveActiveScopes(2, false, toggledFromHidden)).toEqual(['world-intel', 'odd-jobs', 'minigames-trove']);

    // Hard-Only manuscripts are excluded from first-run steps (e.g. step-04 only has ms-039 which is Hard Only).
    const hardOnlyIds = new Set(WEAPON_MANUSCRIPTS.filter((m) => m.difficulty === 'Hard Only').map((m) => m.id));
    expect((step04.linkedManuscriptIds ?? []).filter((id) => !hardOnlyIds.has(id))).toEqual([]);

    // First-run weapon fallback notes preserve regional vendor town availability.
    const barretRifle = WEAPONS.find((w) => w.id === 'wpn-09')!;
    expect(barretRifle.vendorFallbackNote).toContain('Under Junon');
  });
});
