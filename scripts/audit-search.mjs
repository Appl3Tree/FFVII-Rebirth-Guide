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

const BANNED_SPOILER_QUERIES = [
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
];

const KEY_TOP_HIT_QUERIES = [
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

async function loadSearchModule() {
  const result = await esbuild.build({
    stdin: {
      contents: `
        export * from './src/lib/search.ts';
        export { ALL_TRACKABLE_IDS } from './src/data/progressIds.ts';
      `,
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

const { getSearchIndex, runSearchWithTotal, ALL_TRACKABLE_IDS } = await loadSearchModule();

const safeIndex = getSearchIndex(true);
const fullIndex = getSearchIndex(false);

check(
  safeIndex.length >= 1400,
  `getSearchIndex(true).length expected >= 1400, got ${safeIndex.length}`,
);
check(
  safeIndex.length === fullIndex.length,
  `Index length parity failed: spoilerSafe=true (${safeIndex.length}) !== spoilerSafe=false (${fullIndex.length})`,
);

// Unique IDs & identical ID order between spoilerSafe=true and spoilerSafe=false
const safeIds = new Set();
for (let i = 0; i < safeIndex.length; i += 1) {
  const safeItem = safeIndex[i];
  const fullItem = fullIndex[i];
  check(!safeIds.has(safeItem.id), `Duplicate search index id "${safeItem.id}"`);
  safeIds.add(safeItem.id);
  check(
    safeItem.id === fullItem?.id,
    `Search index ID order mismatch at [${i}]: "${safeItem.id}" vs "${fullItem?.id}"`,
  );
}

// Guide Checklist and Play Log IDs must all resolve in global search.
for (const id of ALL_TRACKABLE_IDS) {
  check(safeIds.has(id), `Trackable ID "${id}" missing from search index`);
}

const kindCounts = new Map();
for (const item of safeIndex) {
  kindCounts.set(item.kind, (kindCounts.get(item.kind) ?? 0) + 1);
}
check(kindCounts.size === 28, `Expected 28 search kinds, got ${kindCounts.size}`);
for (const [kind, expectedCount] of [
  ['Chocobo Stop', 48],
  ['Cache', 49],
  ['Play Log Check', 50],
  ["Queen's Blood Card", 145],
  ['Arena Bout', 44],
  ['Regional Intel', 118],
  ['Date Companion', 6],
  ['Armor', 68],
  ['Accessory', 98],
  ['Materia', 88],
  ['Transmuter Recipe', 110],
  ['Item', 109],
  ['Shop', 28],
  ['Enemy Intel', 230],
]) {
  check(
    kindCounts.get(kind) === expectedCount,
    `Search index kind "${kind}" expected ${expectedCount}, got ${kindCounts.get(kind) ?? 0}`,
  );
}

// Empty query returns 14 Chapter Quick Jumps targeting walkthrough
const emptySafe = runSearchWithTotal(safeIndex, '');
check(
  emptySafe.total === 14 && emptySafe.items.length === 14,
  `Empty query expected 14 chapter quick jumps, got ${emptySafe.items.length} (total ${emptySafe.total})`,
);
for (let i = 0; i < emptySafe.items.length; i += 1) {
  const ch = emptySafe.items[i];
  check(
    ch.kind === 'Chapter' && ch.targetView === 'walkthrough' && ch.targetChapter === i + 1,
    `Empty query item[${i}] expected Chapter ${i + 1} -> walkthrough, got ${ch.kind} ${ch.targetChapter} -> ${ch.targetView}`,
  );
}

// Tokenized search can match separate, non-spoiler names such as "Forgotten Toys" near
// "Ancient Capital Tower". The exact spoiler phrase and its unredacted records must stay hidden.
const ALLOWED_TOKEN_COLLISIONS = {
  Reno: /\brenowned\b/i,
  'Forgotten Capital': /\bforgotten toys\b.*\bancient capital tower\b/i,
};

// 0 spoiler leaks under spoilerSafe=true, >= 1 exact hits under spoilerSafe=false
for (const term of BANNED_SPOILER_QUERIES) {
  const rawPattern = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  const fullRes = runSearchWithTotal(fullIndex, term, fullIndex.length);
  const fullExactIds = new Set(
    fullRes.items
      .filter((item) => rawPattern.test(`${item.title} ${item.subtitle} ${item.keywords}`))
      .map((item) => item.id),
  );
  check(
    fullExactIds.size >= 1,
    `Full search (spoilerSafe=false) expected >= 1 exact hit for "${term}", got 0`,
  );

  const safeRes = runSearchWithTotal(safeIndex, term, safeIndex.length);
  const allowedCollisionRe = ALLOWED_TOKEN_COLLISIONS[term];
  if (!allowedCollisionRe) {
    check(
      safeRes.total === 0 && safeRes.items.length === 0,
      `Spoiler-Safe search leaked "${term}": got ${safeRes.total} hit(s) (first: ${safeRes.items[0]?.id ?? 'none'} "${safeRes.items[0]?.title ?? ''}")`,
    );
  } else {
    const leaked = safeRes.items.filter((item) => {
      const blob = `${item.title} ${item.subtitle} ${item.keywords}`;
      return fullExactIds.has(item.id) || rawPattern.test(blob) || !allowedCollisionRe.test(blob);
    });
    check(
      leaked.length === 0,
      `Spoiler-Safe search leaked "${term}": got ${leaked.length} unredacted hit(s) (first: ${leaked[0]?.id ?? 'none'} "${leaked[0]?.title ?? ''}")`,
    );
  }

  for (const item of safeIndex) {
    const blob = `${item.title} ${item.subtitle} ${item.keywords}`;
    if (rawPattern.test(blob)) {
      failures.push(`Raw spoiler term "${term}" present in safeIndex[${item.id}] ("${item.title}")`);
      break;
    }
  }
}

// Top-hit accuracy for key queries in both modes
for (const spec of KEY_TOP_HIT_QUERIES) {
  for (const [label, idx] of [
    ['spoilerSafe=true', safeIndex],
    ['spoilerSafe=false', fullIndex],
  ]) {
    const res = runSearchWithTotal(idx, spec.query);
    const top = res.items[0];
    check(
      Boolean(top),
      `Query "${spec.query}" (${label}) returned 0 results`,
    );
    if (top) {
      check(
        spec.titlePattern.test(top.title),
        `Query "${spec.query}" (${label}) top hit expected ${spec.titlePattern}, got "${top.title}" (${top.id})`,
      );
      if (spec.targetView) {
        check(
          top.targetView === spec.targetView,
          `Query "${spec.query}" (${label}) top hit targetView expected "${spec.targetView}", got "${top.targetView}"`,
        );
      }
    }
  }
}

for (const [query, id, view] of [
  ['Ramuh Lidrehl Ghost Square', 'qb-097', 'trove'],
  ['col-33', 'col-33', 'trove'],
  ['Slug-Ray Orb of Gravity', 'ei-015', 'bestiary'],
  ['date-06', 'date-06', 'world'],
]) {
  for (const index of [safeIndex, fullIndex]) {
    const { items } = runSearchWithTotal(index, query);
    check(
      items.some((item) => item.id === id && item.targetView === view && item.targetAnchorId === id),
      `Query "${query}" did not link to ${view} record "${id}"`,
    );
  }
}

if (failures.length > 0) {
  console.error(`\n[audit:search] FAILED with ${failures.length} error(s):`);
  for (const err of failures) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `[audit:search] PASS — ${safeIndex.length} indexed records (exact safe/full parity), 14 Chapter Quick Jumps on empty query, 0/${BANNED_SPOILER_QUERIES.length} spoiler leaks under spoilerSafe=true (all ${BANNED_SPOILER_QUERIES.length} matched under spoilerSafe=false), and ${KEY_TOP_HIT_QUERIES.length}/${KEY_TOP_HIT_QUERIES.length} top-hit key queries accurate.`,
);
