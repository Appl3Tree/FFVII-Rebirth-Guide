import fs from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import {
  ALL_ACHIEVEMENT_IDS,
  ALL_BEAST_BG_IDS,
  ALL_BESTIARY_IDS,
  ALL_CHOCOBO_INTEL_IDS,
  ALL_CLASSIFIED_IDS,
  ALL_COLOSSEUM_IDS,
  ALL_DATE_IDS,
  ALL_DIVINE_INTEL_IDS,
  ALL_EXC_IDS,
  ALL_FIEND_INTEL_IDS,
  ALL_JOB_IDS,
  ALL_LIFESPRING_IDS,
  ALL_MANUSCRIPT_IDS,
  ALL_MOOGLE_IDS,
  ALL_PIANO_IDS,
  ALL_PROTO_IDS,
  ALL_QB_CARD_IDS,
  ALL_REGIONAL_INTEL_IDS,
  ALL_SHINRA_SIM_IDS,
  ALL_STEP_IDS,
  ALL_TOWER_IDS,
  ALL_TRACKABLE_IDS,
  ALL_TROVE_IDS,
  ALL_VR_IDS,
  ALL_WEAPON_IDS,
  CORE_ACHIEVEMENT_IDS,
  getProgressSummary,
  VALID_NOTE_KEYS as PROGRESS_VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS as PROGRESS_VALID_WATCHPOINT_IDS,
} from '../src/data/progressIds';
import { getFirebaseServices } from '../src/lib/firebase';
import { getValidFirebaseAuthOrigin } from '../src/lib/firebaseAuthDomain';
import { firebaseEnabled } from '../src/lib/firebaseConfig';
import { GUIDE_SLUG } from '../src/lib/guideIdentity';
import { cleanSpoilerText, redactSpoilers, safeTitle } from '../src/lib/spoiler';
import {
  ALL_SCOPES,
  AUTH_HINT_KEY,
  buildSyncConflict,
  createDefaultState,
  EXPORT_FORMAT_ID,
  getLocalStorageKey,
  hashPersistedState,
  hasMeaningfulProgress,
  isSafeStorageKey,
  isSameProgress,
  isValidNoteKey,
  isValidTrackableId,
  LOCAL_STORAGE_KEY,
  MAX_CHECKED_KEYS,
  MAX_IMPORT_BYTES,
  MAX_KEY_LENGTH,
  MAX_NOTE_KEYS,
  MAX_NOTE_LENGTH,
  MAX_REVIEWED_WATCHPOINTS,
  mergeStates,
  parseAndValidateBackupJson,
  parsePersistedState,
  parseRouteBookmark,
  SAFE_STORAGE_KEY_PATTERN,
  safeSlice,
  sanitizeCheckedMap,
  sanitizeNoteText,
  sanitizePreferences,
  SCHEMA_VERSION,
  serializeBackupJson,
  THEME_MIRROR_KEY,
  toCloudPreferences,
  VALID_NOTE_KEYS,
  VALID_WATCHPOINT_IDS,
} from '../src/lib/storage';

const JARGON_PATTERN =
  /firebase|firestore|localstorage|\bjson\b|\buid\b|schema|regex|\bslug\b/i;

describe('FFVII Rebirth storage, progressIds, sync conflict merge, backup validation, and spoiler redaction', () => {
  it('uses ff7-rebirth storage keys and defaults to Deep Lifestream Canopy dark theme, Spoiler-Safe ON, PS5, and Chapter 1', () => {
    expect(GUIDE_SLUG).toBe('ff7-rebirth');
    expect(SCHEMA_VERSION).toBe(2);
    expect(MAX_CHECKED_KEYS).toBe(1200);
    expect(VALID_NOTE_KEYS.length).toBe(10);
    expect(MAX_NOTE_KEYS).toBe(10);
    expect(LOCAL_STORAGE_KEY).toBe('ff7RebirthGuide.state.v2');
    expect(THEME_MIRROR_KEY).toBe('ff7RebirthGuide.theme');
    expect(AUTH_HINT_KEY).toBe('ff7RebirthGuide.authHint');
    expect(EXPORT_FORMAT_ID).toBe('ff-perfect-guide-backup-v2');
    expect(getLocalStorageKey(null)).toBe('ff7RebirthGuide.state.v2:guest');
    expect(getLocalStorageKey('abc')).toBe('ff7RebirthGuide.state.v2:uid:abc');

    const s = createDefaultState();
    expect(s.schemaVersion).toBe(2);
    expect(s.preferences).toEqual({
      spoilerSafe: true,
      theme: 'dark',
      platform: 'ps5',
      reviewedWatchpoints: [],
      activeChapter: 1,
      routeBookmark: '',
      hideCompleted: false,
      activeScopes: [
        'main-story',
        'world-intel',
        'odd-jobs',
        'minigames-trove',
        'hard-mode',
        'vr-superboss',
      ],
    });
  });

  it('keeps independent Play Log progress in backups without changing the Guide Checklist totals', () => {
    const progressSource = fs.readFileSync(
      new URL('../src/data/progressIds.ts', import.meta.url),
      'utf8',
    );
    expect(progressSource).not.toMatch(/^\s*import\s+(?!type\b)/m);

    expect(ALL_STEP_IDS).toHaveLength(32);
    expect(ALL_JOB_IDS).toHaveLength(36);
    expect(ALL_PROTO_IDS).toHaveLength(28);
    expect(ALL_EXC_IDS).toHaveLength(10);
    expect(ALL_MOOGLE_IDS).toHaveLength(7);
    expect(ALL_CLASSIFIED_IDS).toHaveLength(6);
    expect(ALL_CHOCOBO_INTEL_IDS).toHaveLength(4);
    expect(ALL_TOWER_IDS).toHaveLength(32);
    expect(ALL_FIEND_INTEL_IDS).toHaveLength(32);
    expect(ALL_DIVINE_INTEL_IDS).toHaveLength(18);
    expect(ALL_LIFESPRING_IDS).toHaveLength(32);
    expect(ALL_REGIONAL_INTEL_IDS).toHaveLength(118);
    expect(ALL_DATE_IDS).toHaveLength(6);
    expect(ALL_TROVE_IDS).toHaveLength(88);
    expect(ALL_PIANO_IDS).toHaveLength(8);
    expect(ALL_QB_CARD_IDS).toHaveLength(145);
    expect(ALL_MANUSCRIPT_IDS).toHaveLength(112);
    expect(ALL_VR_IDS).toHaveLength(56);
    expect(ALL_SHINRA_SIM_IDS).toHaveLength(8);
    expect(ALL_COLOSSEUM_IDS).toHaveLength(33);
    expect(ALL_BEAST_BG_IDS).toHaveLength(11);
    expect(ALL_WEAPON_IDS).toHaveLength(49);
    expect(ALL_BESTIARY_IDS).toHaveLength(230);
    expect(ALL_ACHIEVEMENT_IDS).toHaveLength(61);
    expect(CORE_ACHIEVEMENT_IDS).toHaveLength(60);

    expect([...VALID_NOTE_KEYS]).toEqual([...PROGRESS_VALID_NOTE_KEYS]);
    expect([...VALID_WATCHPOINT_IDS]).toEqual([...PROGRESS_VALID_WATCHPOINT_IDS]);

    expect(ALL_TRACKABLE_IDS).toHaveLength(1191);
    expect(ALL_TRACKABLE_IDS.length).toBeLessThanOrEqual(MAX_CHECKED_KEYS);
    expect(new Set(ALL_TRACKABLE_IDS).size).toBe(1191);
    expect(ALL_TRACKABLE_IDS.join(',').length).toBeLessThanOrEqual(39600);
    for (const id of ALL_TRACKABLE_IDS) {
      expect(isSafeStorageKey(id), `unsafe trackable id "${id}"`).toBe(true);
    }

    // Achievement platforms: 61 system achievements, 1,043 overall milestones (excluding ach-01 wrapper)
    for (const platform of ['ps5', 'ps5pro', 'pc', 'xbox'] as const) {
      const empty = getProgressSummary({}, platform);
      expect(empty.worldIntelTotal).toBe(169);
      expect(empty.regionalIntelTotal).toBe(118);
      expect(empty.datesTotal).toBe(6);
      expect(empty.qbCardsTotal).toBe(145);
      expect(empty.colosseumTotal).toBe(33);
      expect(empty.beastBgTotal).toBe(11);
      expect(empty.platformAchTotal).toBe(61);
      expect(empty.hasSystemAchievements).toBe(true);
      expect(empty.overallTotal).toBe(1043);
      expect(empty.overallDone).toBe(0);
      expect(empty.overallPercent).toBe(0);
    }

    // Switch 2: no system achievements (0/0), 983 guide milestones
    const switchEmpty = getProgressSummary({}, 'switch2');
    expect(switchEmpty.hasSystemAchievements).toBe(false);
    expect(switchEmpty.platformAchTotal).toBe(0);
    expect(switchEmpty.platformAchDone).toBe(0);
    expect(switchEmpty.platformAchPercent).toBe(0);
    expect(switchEmpty.overallTotal).toBe(983);
    expect(switchEmpty.overallDone).toBe(0);
    expect(switchEmpty.overallPercent).toBe(0);

    const siteOnly = parsePersistedState({ checked: {
      'stop-48': true, 'cache-49': true, 'perfect-job-01': true, 'hard-ch-14': true,
    } });
    const restored = parseAndValidateBackupJson(serializeBackupJson(siteOnly, GUIDE_SLUG), GUIDE_SLUG);
    expect(getProgressSummary(restored.checked, 'ps5')).toMatchObject({
      chocoboStopsDone: 1, cachesDone: 1, perfectJobsDone: 1, hardChaptersDone: 1,
      jobsDone: 0, stepsDone: 0, worldIntelDone: 0, overallDone: 0,
    });

    // Full completion excluding Platinum wrapper ach-01
    const allExceptPlat: Record<string, true> = {};
    for (const id of ALL_TRACKABLE_IDS) {
      if (id !== 'ach-01') allExceptPlat[id] = true;
    }

    for (const platform of ['ps5', 'ps5pro', 'pc', 'xbox'] as const) {
      const full = getProgressSummary(allExceptPlat, platform);
      expect(full.worldIntelDone).toBe(169);
      expect(full.datesDone).toBe(6);
      expect(full.qbCardsDone).toBe(145);
      expect(full.colosseumDone).toBe(33);
      expect(full.beastBgDone).toBe(11);
      expect(full.platformAchDone).toBe(60);
      expect(full.platformAchPercent).toBe(98);
      expect(full.overallDone).toBe(1043);
      expect(full.overallTotal).toBe(1043);
      expect(full.overallPercent).toBe(100);
    }

    const switchFull = getProgressSummary(allExceptPlat, 'switch2');
    expect(switchFull.platformAchDone).toBe(0);
    expect(switchFull.platformAchTotal).toBe(0);
    expect(switchFull.overallDone).toBe(983);
    expect(switchFull.overallTotal).toBe(983);
    expect(switchFull.overallPercent).toBe(100);

    // Including ach-01 hits 61/61 (100%) on platform achievements and survives full backup round-trip
    const allWithPlat: Record<string, true> = { ...allExceptPlat, 'ach-01': true };
    const fullPlat = getProgressSummary(allWithPlat, 'ps5');
    expect(fullPlat.platformAchDone).toBe(61);
    expect(fullPlat.platformAchPercent).toBe(100);
    expect(fullPlat.overallDone).toBe(1043);
    expect(fullPlat.overallPercent).toBe(100);

    const fullBackupState = parsePersistedState({ checked: allWithPlat });
    expect(Object.keys(fullBackupState.checked)).toHaveLength(1191);
    expect(parseAndValidateBackupJson(serializeBackupJson(fullBackupState, GUIDE_SLUG), GUIDE_SLUG)).toEqual(
      fullBackupState,
    );

    // Rounding clamp: strictly < 100% whenever done < total (1042/1043 -> 99%, 982/983 -> 99%)
    const oneShort = { ...allExceptPlat };
    delete oneShort['ei-230'];
    const summary1042 = getProgressSummary(oneShort, 'ps5pro');
    expect(summary1042.overallDone).toBe(1042);
    expect(summary1042.overallTotal).toBe(1043);
    expect(summary1042.overallPercent).toBe(99);

    const summarySwitch982 = getProgressSummary(oneShort, 'switch2');
    expect(summarySwitch982.overallDone).toBe(982);
    expect(summarySwitch982.overallTotal).toBe(983);
    expect(summarySwitch982.overallPercent).toBe(99);
  });

  it('sanitizes activeChapter (1..14, default 1), 5 platforms, routeBookmark regex, and cloud preferences round-trip', () => {
    expect(sanitizePreferences({ activeChapter: 1 }).activeChapter).toBe(1);
    expect(sanitizePreferences({ activeChapter: 8 }).activeChapter).toBe(8);
    expect(sanitizePreferences({ activeChapter: 12 }).activeChapter).toBe(12);
    expect(sanitizePreferences({ activeChapter: 14 }).activeChapter).toBe(14);
    for (const invalidCh of [0, -1, 15, 20, 9.5, Number.NaN, '14', null]) {
      expect(sanitizePreferences({ activeChapter: invalidCh }).activeChapter).toBe(1);
    }

    for (const validPlatform of ['ps5', 'ps5pro', 'pc', 'xbox', 'switch2'] as const) {
      expect(sanitizePreferences({ platform: validPlatform }).platform).toBe(validPlatform);
    }
    for (const invalidPlatform of ['ps4', 'switch', 'steam', '', null, 5]) {
      expect(sanitizePreferences({ platform: invalidPlatform }).platform).toBe('ps5');
    }

    // Theme defaults to dark when omitted or invalid
    expect(sanitizePreferences({}).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'canopy' }).theme).toBe('dark');
    expect(sanitizePreferences({ theme: 'light' }).theme).toBe('light');

    for (const valid of [
      'ch-1:step-01',
      'ch-6:costa-del-sol',
      'ch-10:river-of-lights',
      'ch-12:point-of-no-return',
      'ch-13:step-30',
      'ch-14:step-32',
      `ch-14:${'a'.repeat(80)}`,
    ]) {
      const parsed = parsePersistedState({ preferences: { routeBookmark: valid } });
      expect(parsed.preferences.routeBookmark).toBe(valid);
      expect(parseRouteBookmark(valid)).not.toBeNull();
    }

    expect(parseRouteBookmark('ch-1:step-01')).toEqual({
      chapter: 1,
      stepId: 'step-01',
    });
    expect(parseRouteBookmark('ch-14:step-32')).toEqual({
      chapter: 14,
      stepId: 'step-32',
    });

    for (const invalid of [
      '',
      'ch-0:prologue',
      'ch-15:invalid-ch',
      'ch-20:invalid-ch',
      'ch--1:neg',
      'ch-01:leading-zero',
      'ch-1:../traversal',
      'ch-1:UPPERCASE',
      `ch-14:${'a'.repeat(81)}`,
      'reg-1:wrong-prefix',
    ]) {
      expect(
        parsePersistedState({ preferences: { routeBookmark: invalid } }).preferences.routeBookmark,
      ).toBe('');
      expect(parseRouteBookmark(invalid)).toBeNull();
    }

    // Empty routeBookmark is omitted from cloud payload so rules regex never rejects ''
    const defaultState = createDefaultState();
    const cloudEmpty = toCloudPreferences(defaultState.preferences);
    expect(cloudEmpty).not.toHaveProperty('routeBookmark');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudEmpty }))).toBe(
      hashPersistedState(defaultState),
    );

    const bookmarkedState = parsePersistedState({
      preferences: { routeBookmark: 'ch-12:step-27' },
    });
    const cloudBookmarked = toCloudPreferences(bookmarkedState.preferences);
    expect(cloudBookmarked.routeBookmark).toBe('ch-12:step-27');
    expect(hashPersistedState(parsePersistedState({ preferences: cloudBookmarked }))).toBe(
      hashPersistedState(bookmarkedState),
    );
  });

  it('hashes deterministically and merges sync conflicts without dropping notes or watchpoints', () => {
    const local = parsePersistedState({
      checked: { 'step-01': true, 'trove-55': true },
      notes: { 'affinity-date-notes': 'Talk to Tifa/Barret/Red/Yuffie before Aerith in Ch. 10' },
      preferences: { reviewedWatchpoints: ['wp-ch10-river-of-lights-order'] },
    });
    const cloud = parsePersistedState({
      checked: { 'step-01': true, 'wpn-49': true },
      notes: {
        'affinity-date-notes': 'Run Loveless S-Rank with Aerith, Tifa, and Yuffie via Extra Settings',
        'vr-loadouts': 'Equip Magnify + Barrier and First Strike for Brutal challenges',
      },
      preferences: { reviewedWatchpoints: ['wp-loveless-three-heroine-runs'] },
    });
    expect(isSameProgress(local, cloud)).toBe(false);
    expect(hashPersistedState(local)).not.toBe(hashPersistedState(cloud));

    const conflict = buildSyncConflict(local, cloud);
    expect(conflict.addedLocalIds).toEqual(['trove-55']);
    expect(conflict.addedCloudIds).toEqual(['wpn-49']);
    expect(conflict.differingNoteKeys).toEqual(['affinity-date-notes', 'vr-loadouts']);
    expect(conflict.differingWatchpointIds).toEqual([
      'wp-ch10-river-of-lights-order',
      'wp-loveless-three-heroine-runs',
    ]);

    const merged = mergeStates(local, cloud);
    expect(merged.schemaVersion).toBe(2);
    expect(Object.keys(merged.checked).sort()).toEqual(['step-01', 'trove-55', 'wpn-49']);
    expect(merged.notes['affinity-date-notes']).toContain('Talk to Tifa/Barret/Red/Yuffie');
    expect(merged.notes['affinity-date-notes']).toContain(
      '[Cloud]: Run Loveless S-Rank with Aerith, Tifa, and Yuffie via Extra Settings',
    );
    expect(merged.notes['vr-loadouts']).toBe(
      'Equip Magnify + Barrier and First Strike for Brutal challenges',
    );
    expect(merged.preferences.reviewedWatchpoints).toEqual([
      'wp-ch10-river-of-lights-order',
      'wp-loveless-three-heroine-runs',
    ]);
  });

  it('keeps all 10 allowlisted scratchpad keys, drops unknown keys, and strips BiDi/control chars from note text', () => {
    for (const validKey of [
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
    ]) {
      expect(isValidNoteKey(validKey)).toBe(true);
    }
    for (const invalidKey of ['global', 'ch-1', 'ch-14', 'sim-loadouts', 'unknown-notes']) {
      expect(isValidNoteKey(invalidKey)).toBe(false);
    }

    expect(
      sanitizeNoteText('Line 1\n\tLine 2\u202Espoof\u2066iso\u200E\x00\x07 Götterdämmerung ✨'),
    ).toBe('Line 1\n\tLine 2spoofiso Götterdämmerung ✨');

    const parsed = parsePersistedState({
      notes: {
        'hard-mode-notes': 'Rest at Chocobo Stops\u202E\x00 with Cushions for 100% HP+MP',
        'queens-blood-notes': 'Build destroy deck for Rank 11 challenger',
        'unknown-scratchpad': 'Should be dropped',
        'ch-1': 'Dropped non-allowlisted key',
        global: 'Legacy key dropped',
      },
    });
    expect(parsed.notes).toEqual({
      'hard-mode-notes': 'Rest at Chocobo Stops with Cushions for 100% HP+MP',
      'queens-blood-notes': 'Build destroy deck for Rank 11 challenger',
    });

    const imported = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['step-01'],
        notes: {
          'vr-loadouts': 'Equip Genji Gloves\u202E + ATB Boost\x07',
          'legacy-unknown-key': 'Dropped safely on import',
        },
      }),
      GUIDE_SLUG,
    );
    expect(imported.notes).toEqual({ 'vr-loadouts': 'Equip Genji Gloves + ATB Boost' });
  });

  it('preserves both long conflicting notes proportionally and avoids splitting surrogate pairs', () => {
    const merged = mergeStates(
      parsePersistedState({ notes: { 'hard-mode-notes': 'A'.repeat(MAX_NOTE_LENGTH) } }),
      parsePersistedState({ notes: { 'hard-mode-notes': 'B'.repeat(MAX_NOTE_LENGTH) } }),
    );
    expect(merged.notes['hard-mode-notes']!.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    expect(merged.notes['hard-mode-notes']).toContain('AAA');
    expect(merged.notes['hard-mode-notes']).toContain('[Cloud]: BBB');

    const emojiMerged = mergeStates(
      parsePersistedState({ notes: { 'hub-notes': '✨'.repeat(1500) } }),
      parsePersistedState({ notes: { 'hub-notes': '💎'.repeat(1500) } }),
    );
    const val = emojiMerged.notes['hub-notes']!;
    expect(val.length).toBeLessThanOrEqual(MAX_NOTE_LENGTH);
    for (let i = 0; i < val.length; i += 1) {
      const code = val.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff) {
        const next = val.charCodeAt(i + 1);
        expect(next >= 0xdc00 && next <= 0xdfff).toBe(true);
      }
    }
  });

  it('round-trips valid backups and refuses oversize imports, wrong slug, bad counts, and never leaks untrusted keys or jargon', () => {
    const state = parsePersistedState({
      checked: { 'step-01': true, 'job-36': true, 'ms-112': true, 'ei-230': true, 'vr-56': true },
      notes: { 'vr-loadouts': 'Cloud, Yuffie, Aerith with Magnify + Time and First Strike' },
      preferences: {
        spoilerSafe: false,
        theme: 'light',
        platform: 'ps5pro',
        reviewedWatchpoints: [
          'wp-ch12-point-of-no-return',
          'wp-hard-mode-chocobo-cushions',
        ],
        activeChapter: 12,
        routeBookmark: 'ch-12:step-27',
      },
    });
    const payload = serializeBackupJson(state, GUIDE_SLUG);
    expect(parseAndValidateBackupJson(payload, GUIDE_SLUG)).toEqual(state);

    const errorPayloads: readonly [string, string][] = [
      ['', 'empty'],
      ['x'.repeat(MAX_IMPORT_BYTES + 1), 'char fast-path oversize'],
      ['界'.repeat(400_000), 'utf-8 byte oversize'],
      ['{not-valid', 'malformed'],
      ['[]', 'non-object root'],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: 'secret-other-guide-999',
          schemaVersion: 2,
          checked: [],
        }),
        'wrong slug',
      ],
      [
        JSON.stringify({
          format: 'unknown-format-xyz',
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
        }),
        'wrong format',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 99,
          checked: [],
        }),
        'wrong schema version',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: Array.from({ length: MAX_CHECKED_KEYS + 1 }, (_, i) => `item-${i}`),
        }),
        'too many checked items',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: Object.fromEntries(
            Array.from({ length: MAX_NOTE_KEYS + 1 }, (_, i) => [`note-${i}`, 'hi']),
          ),
        }),
        'too many notes',
      ],
      [
        JSON.stringify({
          format: EXPORT_FORMAT_ID,
          guideSlug: GUIDE_SLUG,
          schemaVersion: 2,
          checked: [],
          notes: { 'secret-note-key-xyz': 'a'.repeat(MAX_NOTE_LENGTH + 1) },
        }),
        'oversize note',
      ],
    ];

    for (const [badInput, label] of errorPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(badInput, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught, `expected error for ${label}`).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
      expect(caught!.message).not.toContain('secret-note-key-xyz');
      expect(caught!.message).not.toContain('secret-other-guide-999');
      expect(caught!.message).not.toContain('unknown-format-xyz');
    }
  });

  it('rejects prototype keys, BiDi/control chars, polluted objects, and IDs outside the allowlist', () => {
    expect(isSafeStorageKey('Constructor')).toBe(false);
    expect(isSafeStorageKey('PROTOTYPE')).toBe(false);
    expect(isSafeStorageKey('__PROTO__')).toBe(false);
    expect(isSafeStorageKey('__proto__')).toBe(false);
    expect(isSafeStorageKey('toString')).toBe(false);
    expect(isSafeStorageKey('TOSTRING')).toBe(false);
    expect(isSafeStorageKey('hasOwnProperty')).toBe(false);
    expect(isSafeStorageKey('__custom__')).toBe(false);
    expect(MAX_KEY_LENGTH).toBe(32);
    expect(isSafeStorageKey('step-01')).toBe(true);
    expect(isSafeStorageKey('ei-230')).toBe(true);
    expect(isSafeStorageKey('a'.repeat(32))).toBe(true);

    for (const unsafeKey of [
      'A',
      'Step-01',
      'JOB-01',
      'a'.repeat(33),
      'step-\u202E01',
      'note\u2066bad',
      'ch-1\u200E',
      'step-01\x00',
      'step-01\nline2',
      'step-01\tbad',
      'step 01',
      '../traversal',
      'step.01',
      '-leading-dash',
      '_leading_underscore',
      'a'.repeat(161),
    ]) {
      expect(isSafeStorageKey(unsafeKey), `expected "${unsafeKey}" to be rejected`).toBe(false);
    }

    const key32 = 'k'.repeat(32);
    const key33 = 'k'.repeat(33);
    expect(isValidTrackableId('step-01')).toBe(true);
    expect(isValidTrackableId('ci-04')).toBe(true);
    expect(isValidTrackableId('twr-32')).toBe(true);
    expect(isValidTrackableId('fnd-32')).toBe(true);
    expect(isValidTrackableId('div-18')).toBe(true);
    expect(isValidTrackableId('lsp-32')).toBe(true);
    expect(isValidTrackableId('date-06')).toBe(true);
    expect(isValidTrackableId('qb-145')).toBe(true);
    expect(isValidTrackableId('col-33')).toBe(true);
    expect(isValidTrackableId('bb-11')).toBe(true);
    expect(isValidTrackableId('ei-230')).toBe(true);
    expect(isValidTrackableId('ach-61')).toBe(true);
    expect(isValidTrackableId('ach-62')).toBe(false);
    expect(isValidTrackableId('ei-231')).toBe(false);
    expect(isValidTrackableId('qb-146')).toBe(false);
    expect(isValidTrackableId('col-34')).toBe(false);
    expect(isValidTrackableId('bb-12')).toBe(false);
    expect(isValidTrackableId('date-07')).toBe(false);
    expect(isValidTrackableId('twr-33')).toBe(false);
    expect(isValidTrackableId(key32)).toBe(false);
    expect(
      sanitizeCheckedMap({
        'step-01': true,
        [key32]: true,
        'Step-01': true,
        [key33]: true,
      }),
    ).toEqual({ 'step-01': true });

    // Valid-looking foreign IDs cannot consume the slots for real progress.
    const craftedUnknownBackup = parseAndValidateBackupJson(
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [
          'step-01',
          key32,
          ...Array.from({ length: MAX_CHECKED_KEYS - 2 }, (_, i) => `bogus-${i + 1}`),
        ],
      }),
      GUIDE_SLUG,
    );
    expect(craftedUnknownBackup.checked).toEqual({ 'step-01': true });

    for (const badChecked of [['Step-01'], { 'Step-01': true }, [key33], { [key33]: true }]) {
      expect(() =>
        parseAndValidateBackupJson(
          JSON.stringify({
            format: EXPORT_FORMAT_ID,
            guideSlug: GUIDE_SLUG,
            schemaVersion: 2,
            checked: badChecked,
          }),
          GUIDE_SLUG,
        ),
      ).toThrow(/invalid item entries/i);
    }

    // Lockstep parity check against firestore.rules
    const rulesText = fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    const atom = SAFE_STORAGE_KEY_PATTERN.source.slice(1, -1);
    expect(rulesText).toContain('match /users/{userId}/guides/ff7-rebirth');
    expect(rulesText).toContain("data.guideSlug == 'ff7-rebirth'");
    expect(rulesText).toContain('data.schemaVersion == 2');
    expect(rulesText).toContain(`joined.matches('^${atom}(,${atom})*$')`);
    expect(rulesText).toContain(`c.size() <= ${MAX_CHECKED_KEYS}`);
    expect(rulesText).toContain('joined.size() <= 39600');
    expect(rulesText).toContain(`n.size() <= ${VALID_NOTE_KEYS.length}`);
    expect(rulesText).toContain('p.activeChapter >= 1 && p.activeChapter <= 14');
    expect(rulesText).toContain(
      "p.routeBookmark.size() <= 86 && p.routeBookmark.matches('^ch-(?:[1-9]|1[0-4]):[a-z0-9-]{1,80}$')",
    );
    expect(rulesText).toContain("p.platform in ['ps5', 'ps5pro', 'pc', 'xbox', 'switch2']");
    for (const scope of ALL_SCOPES) {
      expect(rulesText).toContain(`'${scope}'`);
    }
    for (const noteKey of VALID_NOTE_KEYS) {
      expect(rulesText).toContain(`'${noteKey}'`);
      expect(rulesText).toContain(`validNote(n, '${noteKey}')`);
    }
    for (const wpId of VALID_WATCHPOINT_IDS) {
      expect(rulesText).toContain(`'${wpId}'`);
    }

    const pollutedPayloads = [
      `{"__proto__":{"polluted":1},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[]}`,
      `{"Constructor":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[]}`,
      `{"__PROTO__":{},"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[]}`,
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['step-\u202E01'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['Constructor'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: ['toString'],
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { PROTOTYPE: 'bad' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        notes: { 'hub-notes\x07': 'control-char key' },
      }),
      JSON.stringify({
        format: EXPORT_FORMAT_ID,
        guideSlug: GUIDE_SLUG,
        schemaVersion: 2,
        checked: [],
        preferences: ['not', 'a', 'record'],
      }),
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[],"preferences":{"__proto__":{"polluted":true}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[],"preferences":{"Constructor":{}}}`,
      `{"format":"${EXPORT_FORMAT_ID}","guideSlug":"ff7-rebirth","schemaVersion":2,"checked":[],"preferences":{"__PROTO__":{}}}`,
    ];

    for (const raw of pollutedPayloads) {
      let caught: Error | null = null;
      try {
        parseAndValidateBackupJson(raw, GUIDE_SLUG);
      } catch (err) {
        caught = err as Error;
      }
      expect(caught).toBeInstanceOf(Error);
      expect(caught!.message).not.toMatch(/__proto__|constructor|prototype/i);
      expect(caught!.message).not.toMatch(JARGON_PATTERN);
    }
  });

  it('enforces the 8 allowed reviewedWatchpoints, 5-platform allowlist, and 3-way merge of checked, notes, watchpoints, platform, and bookmark', () => {
    expect(VALID_WATCHPOINT_IDS.length).toBe(MAX_REVIEWED_WATCHPOINTS);
    const allWatchpoints = sanitizePreferences({
      reviewedWatchpoints: [
        ...VALID_WATCHPOINT_IDS,
        'wp-ch12-point-of-no-return',
        'unknown-watchpoint',
      ],
    });
    expect(allWatchpoints.reviewedWatchpoints).toEqual([...VALID_WATCHPOINT_IDS]);

    const reviewedOnly = parsePersistedState({
      preferences: {
        platform: 'switch2',
        reviewedWatchpoints: [
          'wp-loveless-three-heroine-runs',
          'wp-ch12-point-of-no-return',
          'wp-ch12-point-of-no-return',
        ],
      },
    });
    expect(reviewedOnly.preferences.platform).toBe('switch2');
    expect(reviewedOnly.preferences.reviewedWatchpoints).toEqual([
      'wp-loveless-three-heroine-runs',
      'wp-ch12-point-of-no-return',
    ]);
    expect(hasMeaningfulProgress(reviewedOnly)).toBe(true);
    expect(hasMeaningfulProgress(createDefaultState())).toBe(false);

    const sanitized = parsePersistedState({
      preferences: {
        platform: 'invalid-console',
        reviewedWatchpoints: ['__proto__', 'Constructor', 'toString', 'not-a-real-watchpoint'],
      },
    });
    expect(sanitized.preferences.platform).toBe('ps5');
    expect(sanitized.preferences.reviewedWatchpoints).toEqual([]);

    const base = parsePersistedState({
      checked: { 'step-01': true, 'job-36': true },
      notes: { 'hub-notes': 'Base note', 'hard-mode-notes': 'Keep or delete' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'ch-10:step-20',
        reviewedWatchpoints: [
          'wp-ch12-point-of-no-return',
          'wp-chapter-select-quest-reset',
          'wp-hard-mode-chocobo-cushions',
        ],
      },
    });
    const deviceA = parsePersistedState({
      checked: { 'step-01': true, 'trove-88': true },
      notes: { 'hub-notes': 'Base note' },
      preferences: {
        platform: 'ps5',
        routeBookmark: 'ch-10:step-20',
        reviewedWatchpoints: [
          'wp-ch12-point-of-no-return',
          'wp-hard-mode-chocobo-cushions',
          'wp-protorelic-assess-traps',
        ],
      },
    });
    const deviceB = parsePersistedState({
      checked: { 'step-01': true, 'job-36': true, 'vr-56': true },
      notes: { 'hub-notes': 'Updated on B', 'hard-mode-notes': 'Keep or delete' },
      preferences: {
        platform: 'xbox',
        routeBookmark: 'ch-13:step-30',
        reviewedWatchpoints: [
          'wp-ch12-point-of-no-return',
          'wp-chapter-select-quest-reset',
          'wp-loveless-three-heroine-runs',
        ],
      },
    });

    const merged3Way = mergeStates(deviceA, deviceB, base);
    expect(Object.keys(merged3Way.checked).sort()).toEqual(['step-01', 'trove-88', 'vr-56']);
    expect(merged3Way.notes).toEqual({ 'hub-notes': 'Updated on B' });
    expect(merged3Way.preferences.platform).toBe('xbox');
    expect(merged3Way.preferences.routeBookmark).toBe('ch-13:step-30');
    expect(merged3Way.preferences.reviewedWatchpoints).toEqual([
      'wp-ch12-point-of-no-return',
      'wp-loveless-three-heroine-runs',
      'wp-protorelic-assess-traps',
    ]);
  });

  it('validates Firebase auth hostnames in getValidFirebaseAuthOrigin', () => {
    expect(getValidFirebaseAuthOrigin('ff-guides.firebaseapp.com')).toBe(
      'https://ff-guides.firebaseapp.com',
    );
    expect(getValidFirebaseAuthOrigin('  Auth.Example.COM  ')).toBe(
      'https://auth.example.com',
    );
    for (const bad of [
      '',
      'localhost',
      'https://ff-guides.firebaseapp.com',
      'ff-guides.firebaseapp.com/path',
      'ff-guides.firebaseapp.com:443',
      '-bad.firebaseapp.com',
      `${'a'.repeat(64)}.com`,
    ]) {
      expect(getValidFirebaseAuthOrigin(bad)).toBeNull();
    }
  });

  it('redacts FFVII Rebirth late-game and secret spoilers cleanly while keeping core party, regions, Chadley, Bahamut Arisen, and Hard Mode intact', () => {
    const sample =
      "In Chapter 13: Where Angels Fear to Tread, enter the Temple of the Ancients for the Black Materia and fight Red Dragon and Demon Gate. In Chapter 14: End of the World at the Forgotten Capital and Planet's Sanctuary, witness Aerith's fate, Jenova Lifeclinger, Bahamut Arisen Whisper, and Sephiroth Reborn. Earlier twists include Jenova Emergent, Galian Beast, Cait Burglar, Don Corneo & Abzu, and Rufus with Darkstar. Interludes follow Zack Fair, Biggs, and Glenn Lodbrok (with Skip Zack's Story in Extra Settings). Post-game unlocks Gilgamesh Island and Gilgamesh, Shadowblood Queen, Defeat Sephiroth in 3D Brawler (3D Brawler: Sephiroth), Rulers of the Outer Worlds with Virtual Sephiroth, Bonds of Friendship, To Be a Hero, and the Skywheel Kiss. Safe terms: Cloud, Barret, Tifa, Aerith, Red XIII, Yuffie, Cait Sith, Cid, Vincent, Grasslands, Junon, Corel, Costa del Sol, Gold Saucer, Gongaga, Cosmo Canyon, Nibel, Shinra Manor, Meridian Ocean, Chadley, Johnny's Treasure Trove, Queen's Blood, Bahamut Arisen Summon, Loveless, and Hard Mode Chocobo Cushions.";

    const redacted = redactSpoilers(sample, true);
    expect(cleanSpoilerText(sample, true)).toBe(redacted);

    // Requested redactions verified
    expect(redacted).toContain('Chapter 13: The Northern Voyage');
    expect(redacted).toContain('Chapter 13 Ancient Dungeon');
    expect(redacted).toContain('Chapter 13 Ancient Relic');
    expect(redacted).toContain('Chapter 13 Lava Boss');
    expect(redacted).toContain('Chapter 13 Finale Boss');
    expect(redacted).toContain('Chapter 14: The Finale');
    expect(redacted).toContain('Chapter 14 Final Area');
    expect(redacted).toContain('Chapter 14 Final Sanctuary');
    expect(redacted).toContain('Chapter 14 Altar Climax');
    expect(redacted).toContain('Chapter 14 Phase 1 Boss');
    expect(redacted).toContain('Chapter 14 Fate Entity');
    expect(redacted).toContain('Chapter 14 Multi-Party Boss');
    expect(redacted).toContain('Chapter 5 Ship Boss');
    expect(redacted).toContain('Chapter 11 Manor Boss');
    expect(redacted).toContain('Chapter 12 Keystone Twist');
    expect(redacted).toContain('Chapter 12 Arena Ambush');
    expect(redacted).toContain('Chapter 12 Executive Duelist');
    expect(redacted).toContain("Executive's Guard Hound");
    expect(redacted).toContain('Interlude Protagonist');
    expect(redacted).toContain('Interlude Survivor');
    expect(redacted).toContain('Enigmatic Hooded Envoy');
    expect(redacted).toContain('Skip Interlude Segments');
    expect(redacted).toContain('Secret Ocean Island');
    expect(redacted).toContain('Secret Ocean Superboss');
    expect(redacted).toContain("Final Queen's Blood Challenger");
    expect(redacted).toContain('Defeat Hidden Final Opponent in 3D Brawler');
    expect(redacted).toContain('3D Brawler: Hidden Final Opponent');
    expect(redacted).toContain('Brutal VR Challenge #6');
    expect(redacted).toContain('Final Brutal VR Boss');
    expect(redacted).toContain('Legendary VR Bout #8');
    expect(redacted).toContain('Legendary VR Bout #9');
    expect(redacted).toContain('Intimate Skywheel Conclusion');

    // Curly apostrophes, possessives, standalone short aliases
    expect(redactSpoilers('Skip Zack’s Story and Aerith’s fate at the Altar', true)).toBe(
      'Skip Interlude Segments and Chapter 14 Altar Climax',
    );
    expect(
      redactSpoilers("Zack's team-up against Virtual Sephiroth's Octaslash and Rufus’s Darkstar", true),
    ).toBe(
      "Interlude Protagonist's team-up against Final Brutal VR Boss's Octaslash and Chapter 12 Executive Duelist's Executive's Guard Hound",
    );
    expect(redactSpoilers('Don Corneo summons Abzu after Gilgamesh’s trial', true)).toBe(
      "Underworld Boss summons Chapter 12 Arena Beast after Secret Ocean Superboss's trial",
    );

    // Core party, open-world regions, Chadley, Bahamut Arisen (non-Whisper), Loveless, Hard Mode intact
    expect(redacted).toContain('Cloud, Barret, Tifa, Aerith, Red XIII, Yuffie, Cait Sith, Cid, Manor Secret Ally');
    expect(redacted).toContain(
      'Grasslands, Junon, Corel, Costa del Sol, Gold Saucer, Gongaga, Cosmo Canyon, Nibel, Shinra Manor, Meridian Ocean',
    );
    expect(redacted).toContain("Chadley, Johnny's Treasure Trove, Queen's Blood");
    expect(redacted).toContain('Bahamut Arisen Summon, Loveless, and Hard Mode Chocobo Cushions');

    // No leaked spoiler identities remain
    expect(redacted).not.toMatch(
      /\b(?:Sephiroth|Virtual\s+Sephiroth|Sephiroth\s+Reborn|To\s+Be\s+a\s+Hero|Bonds\s+of\s+Friendship|Rulers\s+of\s+the\s+Outer\s+Worlds|Jenova\s+(?:Lifeclinger|Emergent)|Bahamut\s+Arisen\s+Whisper|Gilgamesh(?:\s+Island)?|Shadowblood\s+Queen|Galian\s+Beast|Temple\s+of\s+the\s+Ancients|Forgotten\s+Capital|Planet['’]s\s+Sanctuary|Black\s+Materia|Demon\s+Gate|Red\s+Dragon|Rufus(?:\s+Shinra)?|Darkstar|Don\s+Corneo|Abzu|Cait\s+Burglar|Zack(?:\s+Fair)?|Biggs|Glenn\s+Lodbrok|Vincent|Aerith['’]s\s+fate|Skywheel\s+Kiss)\b/i,
    );

    // safeTitle helper
    expect(safeTitle('Defeat Gilgamesh', undefined, true)).toBe('Defeat Secret Ocean Superboss');
    expect(safeTitle('To Be a Hero', 'Legendary VR Bout #9', true)).toBe('Legendary VR Bout #9');
    expect(safeTitle('To Be a Hero', 'Legendary VR Bout #9', false)).toBe('To Be a Hero');

    // Pass 3 High #1: expanded late-game & bonus redactions (with pair rules ordered before single names)
    const expandedSample =
      'Unlock One-Winged Angel after 88/88 Trove, fight Forgotten Specimen in Ch. 11, recover the stolen Keystone from Elena & Rude, navigate the Ancient Temple against Reno & Rude (or Rude & Reno), Tseng, and standalone Reno, then cross the Sleeping Forest.';
    const expandedRedacted = redactSpoilers(expandedSample, true);
    expect(expandedRedacted).toContain('Final Bonus Sheet Music');
    expect(expandedRedacted).toContain('Ch. 11 Research Facility Boss');
    expect(expandedRedacted).toContain('Chapter 12 Story Relic');
    expect(expandedRedacted).toContain('Ch. 13 Turk Pair');
    expect(expandedRedacted).toContain('Ch. 13 Ancient Dungeon');
    expect(expandedRedacted).toContain('Ch. 13 Turk Pair (or Ch. 13 Turk Pair)');
    expect(expandedRedacted).toContain('Senior Turk Commander');
    expect(expandedRedacted).toContain('standalone Senior Turk Operative');
    expect(expandedRedacted).toContain('Ch. 13 Final Forest');
    expect(expandedRedacted).not.toMatch(
      /\b(?:One-Winged\s+Angel|Ancient\s+Temple|Sleeping\s+Forest|stolen\s+Keystone|Forgotten\s+Specimen|Elena\s*&\s*Rude|Rude\s*&\s*Reno|Reno\s*&\s*Rude|Tseng|Reno)\b/i,
    );
    expect(redactSpoilers(expandedSample, false)).toBe(expandedSample);

    // Spoiler-safe OFF returns verbatim text
    expect(redactSpoilers(sample, false)).toBe(sample);
    expect(cleanSpoilerText(sample, false)).toBe(sample);
  });

  it('truncates UTF-16 surrogate pairs cleanly in safeSlice and sanitizeNoteText without dangling high surrogates', () => {
    const emoji = '😀'; // UTF-16 code units: 0xD83D 0xDE00 (length 2)
    expect(emoji.length).toBe(2);

    expect(safeSlice(emoji, 0)).toBe('');
    expect(safeSlice(emoji, 1)).toBe('');
    expect(safeSlice(emoji, 2)).toBe(emoji);
    expect(safeSlice(`${emoji}x`, 2)).toBe(emoji);
    expect(safeSlice('abc', 10)).toBe('abc');

    const boundaryInput = `${'a'.repeat(MAX_NOTE_LENGTH - 1)}${emoji}`;
    expect(boundaryInput.length).toBe(MAX_NOTE_LENGTH + 1);

    const sliced = safeSlice(boundaryInput, MAX_NOTE_LENGTH);
    expect(sliced.length).toBe(MAX_NOTE_LENGTH - 1);
    const lastSlicedCode = sliced.charCodeAt(sliced.length - 1);
    expect(lastSlicedCode < 0xd800 || lastSlicedCode > 0xdbff).toBe(true);

    const sanitized = sanitizeNoteText(`\u0000\u202E${boundaryInput}`);
    expect(sanitized.length).toBe(MAX_NOTE_LENGTH - 1);
    expect(sanitized).toBe('a'.repeat(MAX_NOTE_LENGTH - 1));
    const lastSanitizedCode = sanitized.charCodeAt(sanitized.length - 1);
    expect(lastSanitizedCode < 0xd800 || lastSanitizedCode > 0xdbff).toBe(true);
  });

  it('defaults Firebase cloud sync to disabled without env config', () => {
    expect(firebaseEnabled).toBe(false);
    expect(getFirebaseServices()).toBeNull();
  });

  it('disables cloud sync when a copied environment targets another guide', async () => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', 'fixture');
    vi.stubEnv('VITE_FIREBASE_AUTH_DOMAIN', 'rebirth.example');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', 'fixture');
    vi.stubEnv('VITE_FIREBASE_APP_ID', 'fixture');
    try {
      for (const [slug, expected] of [['ff8', false], [' ff7-rebirth ', true]] as const) {
        vi.resetModules();
        vi.stubEnv('VITE_GUIDE_SLUG', slug);
        // Dynamic import intentionally exercises module-load env evaluation after vi.resetModules().
        expect((await import('../src/lib/firebaseConfig')).firebaseEnabled).toBe(expected);
      }
    } finally {
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
