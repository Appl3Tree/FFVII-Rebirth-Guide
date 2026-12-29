import { describe, expect, it } from 'vitest';
import { ALL_TRACKABLE_IDS } from '../src/data/progressIds';
import { getProgressLabel } from '../src/data/progressLabels';
import { getSearchIndex, runSearchWithTotal } from '../src/lib/search';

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
  'Sleeping Forest',
  'Tseng',
  'Reno',
  'Forgotten Specimen',
  'Vincent',
] as const;

const KEY_TOP_HIT_QUERIES: ReadonlyArray<{
  query: string;
  titlePattern: RegExp;
  targetView?: string;
}> = [
  { query: 'Genji Gloves', titlePattern: /^Genji Gloves$/i, targetView: 'arsenal' },
  { query: 'Gotterdammerung', titlePattern: /^Götterdämmerung$/i, targetView: 'arsenal' },
  { query: 'Magnify', titlePattern: /^Magnify$/i, targetView: 'arsenal' },
  { query: 'Elemental', titlePattern: /^Elemental$/i, targetView: 'arsenal' },
  { query: 'Quetzalcoatl', titlePattern: /^Quetzalcoatl$/i },
  { query: 'Two Legs', titlePattern: /^Two Legs\? Nothin' To It$/i, targetView: 'trove' },
  { query: 'Cant Stop Wont Stop', titlePattern: /^Can't Stop, Won't Stop$/i, targetView: 'world' },
  { query: 'Corsairs Compass', titlePattern: /^Corsair's Compass$/i, targetView: 'arsenal' },
  { query: 'Bagnadrana', titlePattern: /^Bagnadrana$/i, targetView: 'bestiary' },
  { query: 'Warmages Armband', titlePattern: /^Warmage's Armband$/i, targetView: 'arsenal' },
  { query: 'Chocobo Armband', titlePattern: /^Chocobo Armband$/i, targetView: 'arsenal' },
  { query: 'Cushion', titlePattern: /^Cushion$/i, targetView: 'arsenal' },
  { query: 'Queens Blood', titlePattern: /^Queen's Blood$/i, targetView: 'trove' },
  { query: 'The Zoomies', titlePattern: /The Zoomies/i, targetView: 'trove' },
  { query: 'Field of Nightmares', titlePattern: /Field of Nightmares/i, targetView: 'trove' },
  { query: "Bill's Ranch Tower", titlePattern: /Bill['’]s Ranch Tower/i, targetView: 'world' },
  { query: "Moogle's Amulet", titlePattern: /^Moogle['’]s Amulet$/i, targetView: 'arsenal' },
];

describe('Gaia Expedition Atlas search index & ranking', () => {
  it('indexes the Guide Checklist and separate Play Log tasks in both spoiler modes', () => {
    const safeA = getSearchIndex(true);
    const safeB = getSearchIndex(true);
    const fullA = getSearchIndex(false);
    const fullB = getSearchIndex(false);

    expect(safeA).toBe(safeB);
    expect(fullA).toBe(fullB);
    expect(safeA.length).toBeGreaterThanOrEqual(1400);
    expect(safeA.length).toBe(fullA.length);

    const uniqueIds = new Set(safeA.map((item) => item.id));
    expect(uniqueIds.size).toBe(safeA.length);
    expect(safeA.map((item) => item.id)).toEqual(fullA.map((item) => item.id));

    for (const id of ALL_TRACKABLE_IDS) {
      expect(uniqueIds.has(id), `Trackable ID "${id}" missing from search index`).toBe(true);
    }

    const kindCounts = new Map<string, number>();
    for (const item of safeA) {
      kindCounts.set(item.kind, (kindCounts.get(item.kind) ?? 0) + 1);
    }
    expect(kindCounts.size).toBe(28);
    expect(kindCounts.get('Chocobo Stop')).toBe(48);
    expect(kindCounts.get('Cache')).toBe(49);
    expect(kindCounts.get('Play Log Check')).toBe(50);
    expect(kindCounts.get("Queen's Blood Card")).toBe(145);
    expect(kindCounts.get('Arena Bout')).toBe(44);
    expect(kindCounts.get('Regional Intel')).toBe(118);
    expect(kindCounts.get('Date Companion')).toBe(6);
    expect(kindCounts.get('Armor')).toBe(68);
    expect(kindCounts.get('Accessory')).toBe(98);
    expect(kindCounts.get('Materia')).toBe(88);
    expect(kindCounts.get('Transmuter Recipe')).toBe(110);
    expect(kindCounts.get('Item')).toBe(109);
    expect(kindCounts.get('Shop')).toBe(28);
    expect(kindCounts.get('Enemy Intel')).toBe(230);
  });

  it('returns the 14 Chapter Quick Jumps targeting walkthrough on empty or whitespace queries', () => {
    const safeIndex = getSearchIndex(true);

    for (const q of ['', '   ', '---']) {
      const res = runSearchWithTotal(safeIndex, q);
      expect(res.total).toBe(14);
      expect(res.items).toHaveLength(14);
      expect(res.items.every((item) => item.kind === 'Chapter')).toBe(true);
      expect(res.items.every((item) => item.targetView === 'walkthrough')).toBe(true);
      expect(res.items.map((item) => item.targetChapter)).toEqual([
        1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14,
      ]);
    }

    const capped = runSearchWithTotal(safeIndex, '', 5);
    expect(capped.total).toBe(14);
    expect(capped.items).toHaveLength(5);
  });

  it('enforces zero spoiler leaks across all banned terms when spoilerSafe=true while matching them when spoilerSafe=false', () => {
    const safeIndex = getSearchIndex(true);
    const fullIndex = getSearchIndex(false);
    // Separate, non-spoiler names can share words with a spoiler phrase, e.g. "Forgotten Toys"
    // near "Ancient Capital Tower". The exact spoiler name and its unredacted records must stay hidden.
    const allowedTokenCollisions: Record<string, RegExp> = {
      Reno: /\brenowned\b/i,
      'Forgotten Capital': /\bforgotten toys\b.*\bancient capital tower\b/i,
    };

    for (const term of BANNED_SPOILER_TERMS) {
      const rawRegex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const fullResult = runSearchWithTotal(fullIndex, term, fullIndex.length);
      const fullExactIds = new Set(
        fullResult.items
          .filter((item) => rawRegex.test(`${item.title} ${item.subtitle} ${item.keywords}`))
          .map((item) => item.id),
      );
      expect(
        fullExactIds.size,
        `Expected >= 1 exact hit for "${term}" when spoilerSafe=false`,
      ).toBeGreaterThanOrEqual(1);

      const safeResult = runSearchWithTotal(safeIndex, term, safeIndex.length);
      const allowedCollisionRe = allowedTokenCollisions[term];
      if (!allowedCollisionRe) {
        expect(safeResult.total, `Expected 0 hits for "${term}" when spoilerSafe=true`).toBe(0);
        expect(safeResult.items).toHaveLength(0);
      } else {
        const leaked = safeResult.items.filter((item) => {
          const blob = `${item.title} ${item.subtitle} ${item.keywords}`;
          return fullExactIds.has(item.id) || rawRegex.test(blob) || !allowedCollisionRe.test(blob);
        });
        expect(
          leaked,
          `Expected 0 unredacted hits for "${term}" when spoilerSafe=true`,
        ).toHaveLength(0);
      }

      for (const item of safeIndex) {
        expect(rawRegex.test(`${item.title} ${item.subtitle} ${item.keywords}`)).toBe(false);
      }
    }
  });

  it('ranks exact and folded key queries accurately at #1 across diacritics and punctuation', () => {
    const safeIndex = getSearchIndex(true);
    const fullIndex = getSearchIndex(false);

    for (const spec of KEY_TOP_HIT_QUERIES) {
      for (const idx of [safeIndex, fullIndex]) {
        const res = runSearchWithTotal(idx, spec.query);
        expect(res.total, `Expected matches for "${spec.query}"`).toBeGreaterThanOrEqual(1);
        expect(res.items[0]?.title).toMatch(spec.titlePattern);
        if (spec.targetView) {
          expect(res.items[0]?.targetView).toBe(spec.targetView);
        }
      }
    }
  });

  it.each([
    ['Ramuh Lidrehl Ghost Square', 'qb-097', 'trove'],
    ['col-33', 'col-33', 'trove'],
    ['Slug-Ray Orb of Gravity', 'ei-015', 'bestiary'],
    ['date-06', 'date-06', 'world'],
  ])('finds a direct checklist link for "%s" in both spoiler modes', (query, id, targetView) => {
    for (const spoilerSafe of [true, false]) {
      expect(runSearchWithTotal(getSearchIndex(spoilerSafe), query).items).toContainEqual(
        expect.objectContaining({ id, targetView, targetAnchorId: id }),
      );
    }
  });

  it('respects custom result limits while reporting full total match counts', () => {
    const safeIndex = getSearchIndex(true);
    const fullRes = runSearchWithTotal(safeIndex, 'Materia', 200);
    const limitedRes = runSearchWithTotal(safeIndex, 'Materia', 10);

    expect(fullRes.total).toBeGreaterThan(10);
    expect(limitedRes.total).toBe(fullRes.total);
    expect(limitedRes.items).toHaveLength(10);
    expect(limitedRes.items).toEqual(fullRes.items.slice(0, 10));
  });
});

describe('progressLabels coverage & spoiler redaction', () => {
  it('resolves human-readable labels for Guide Checklist and Play Log progress without spoiler leaks', () => {
    expect(ALL_TRACKABLE_IDS).toHaveLength(1191);

    const spoilerPatterns = BANNED_SPOILER_TERMS.map(
      (term) => new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
    );

    for (const id of ALL_TRACKABLE_IDS) {
      const safeLabel = getProgressLabel(id, true);
      const fullLabel = getProgressLabel(id, false);

      expect(safeLabel.trim().length).toBeGreaterThan(0);
      expect(safeLabel).not.toBe(id);
      expect(fullLabel.trim().length).toBeGreaterThan(0);
      expect(fullLabel).not.toBe(id);

      for (const re of spoilerPatterns) {
        expect(re.test(safeLabel), `Spoiler leak in safe progressLabel for "${id}": "${safeLabel}"`).toBe(
          false,
        );
      }
    }

    // Spot-check spoiler-safe vs full differentiation on late-game IDs
    expect(getProgressLabel('ei-230', false)).toContain('Virtual Sephiroth');
    expect(getProgressLabel('ei-230', true)).not.toContain('Virtual Sephiroth');
    expect(getProgressLabel('vr-55', false)).toContain('Bonds of Friendship');
    expect(getProgressLabel('vr-55', true)).not.toContain('Bonds of Friendship');
    expect(getProgressLabel('ms-016', false)).toContain('To Be a Hero');
    expect(getProgressLabel('ms-016', true)).not.toContain('To Be a Hero');
    expect(getProgressLabel('piano-08', false)).toContain('One-Winged Angel');
    expect(getProgressLabel('piano-08', true)).toContain('Final Bonus Sheet Music');
    expect(getProgressLabel('piano-08', true)).not.toContain('One-Winged Angel');
    expect(getProgressLabel('qb-145', false)).toContain('Shadowblood Queen');
    expect(getProgressLabel('qb-145', true)).not.toContain('Shadowblood Queen');
    expect(getProgressLabel('qb-106', false)).toContain('Gilgamesh');
    expect(getProgressLabel('qb-106', true)).not.toContain('Gilgamesh');
    expect(getProgressLabel('col-33', true)).toContain('Musclehead Colosseum');
    expect(getProgressLabel('bb-01', true)).toContain('Beast Battleground');
    expect(getProgressLabel('twr-01', true)).toContain('Activation Intel');
    expect(getProgressLabel('date-01', true)).toContain('Ch. 12 Date');

    // Graceful fallback for unknown IDs
    expect(getProgressLabel('unknown-id-999', true)).toBe('unknown-id-999');
  });
});
