import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AssessReticleIcon, MateriaArsenalIcon, MoogleShopIcon } from '../ui/GameIcons';
import {
  ACCESSORIES,
  ARMOR,
  ITEMS,
  MATERIA,
  SHOPS,
  TRANSMUTER_RECIPES,
  WEAPONS,
} from '../../data/arsenalTransmuterShops';
import { BESTIARY_DROP_LOOKUP, type BestiaryDropTarget } from '../../data/bestiaryDropLookup';
import { WEAPON_DETAILS } from '../../data/weaponDetails';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type {
  AccessoryEntry, ActiveView, ArmorEntry, ItemEntry, MateriaEntry, ShopEntry, TransmuterRecipeEntry, WeaponEntry,
} from '../../types/guide';
import { SurveyMeterSvg } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { WeaponDossierBody } from './entryBodies';

const TABS = ['weapons', 'armor', 'accessories', 'materia', 'transmuter', 'items', 'shops'] as const;
type ArsenalTab = (typeof TABS)[number];
type NavigateTarget = (view: ActiveView, anchorId?: string) => void;

const TAB_INFO = {
  weapons: {
    label: 'Weapons', heading: 'Weapons & Abilities', prefix: 'wpn-', count: WEAPONS.length,
    filter: 'Character',
    choices: ['Cloud', 'Barret', 'Tifa', 'Aerith', 'Red XIII', 'Yuffie', 'Cait Sith'] satisfies readonly WeaponEntry['character'][],
    searchHint: 'Weapon, ability, chapter, or location',
  },
  armor: {
    label: 'Armor', heading: 'Armor', prefix: 'arm-', count: ARMOR.length,
    filter: 'Tier',
    choices: ['Vendor', 'Crafted', 'Unique / Endgame', 'DLC Bonus'] satisfies readonly ArmorEntry['tier'][],
    searchHint: 'Armor, defense, materia slots, or location',
  },
  accessories: {
    label: 'Accessories', heading: 'Accessories', prefix: 'acc-', count: ACCESSORIES.length,
    filter: 'Category',
    choices: ['Genji / Endgame', 'Crafted', 'Minigame / Quest', 'Shop / DLC'] satisfies readonly AccessoryEntry['category'][],
    searchHint: 'Accessory, effect, or location',
  },
  materia: {
    label: 'Materia', heading: 'Materia', prefix: 'mat-', count: MATERIA.length,
    filter: 'Color',
    choices: ['Magic (Green)', 'Support (Blue)', 'Command (Yellow)', 'Complete (Purple)', 'Summoning (Red)'] satisfies readonly MateriaEntry['color'][],
    searchHint: 'Materia, effect, copy limit, or location',
  },
  transmuter: {
    label: 'Transmuter', heading: 'Item Transmuter Recipes', prefix: 'rec-', count: TRANSMUTER_RECIPES.length,
    filter: 'Category',
    choices: [
      'Consumable',
      'Armor & Upgrades',
      'Accessory',
      'Enhanced Accessory',
      'Genji Gear',
      'Key Quest / Utility',
    ] satisfies readonly TransmuterRecipeEntry['category'][],
    searchHint: 'Recipe, level, ingredient, or enemy source',
  },
  items: {
    label: 'Items & Materials', heading: 'Consumables, Materials & Key Items', prefix: 'itm-', count: ITEMS.length,
    filter: 'Category',
    choices: [
      'HP & MP Recovery',
      'Revival & Status',
      'Battle Offense & Utility',
      'Crafting Materials',
      'Key Materials & Currency',
    ] satisfies readonly ItemEntry['category'][],
    searchHint: 'Item, material, effect, enemy drop, or shop',
  },
  shops: {
    label: 'Shops', heading: 'Shop Stock Tables', prefix: 'shop-', count: SHOPS.length,
    filter: 'Currency',
    choices: ['Gil', 'Data Points', 'Moogle Medals', 'GP', 'Chocograss'] satisfies readonly ShopEntry['currency'][],
    searchHint: 'Shop, region, or stocked item',
  },
} as const;

function tabForAnchor(anchor: string): ArsenalTab | undefined {
  const panel = TABS.find((candidate) => anchor === `arsenal-panel-${candidate}`);
  if (panel) return panel;
  return TABS.find((candidate) => anchor.startsWith(TAB_INFO[candidate].prefix));
}

const PAGE_SIZE = 40;
const PAGED_CATALOGS = {
  armor: ARMOR,
  accessories: ACCESSORIES,
  materia: MATERIA,
  transmuter: TRANSMUTER_RECIPES,
  items: ITEMS,
};
type PagedTab = keyof typeof PAGED_CATALOGS;

function isPagedTab(tab: ArsenalTab): tab is PagedTab {
  return Object.prototype.hasOwnProperty.call(PAGED_CATALOGS, tab);
}
const DEFAULT_FILTERS = { query: '', choice: 'All', limitedOnly: false };
type DirectoryFilters = typeof DEFAULT_FILTERS;

const MATERIA_BADGES: Record<MateriaEntry['color'], string> = {
  'Magic (Green)': 'atlas-badge-emerald',
  'Support (Blue)': 'atlas-badge-ocean',
  'Command (Yellow)': 'atlas-badge-gold',
  'Complete (Purple)': 'atlas-badge-violet',
  'Summoning (Red)': 'atlas-badge-crimson',
};

function indexBestiaryTargets(entries: readonly (ItemEntry | AccessoryEntry | TransmuterRecipeEntry)[]) {
  const targets = new Map<string, BestiaryDropTarget[]>();
  for (const entry of entries) {
    if (!entry.bestiarySources?.length) continue;
    const enemies: BestiaryDropTarget[] = [];
    for (const name of entry.bestiarySources) {
      const enemy = BESTIARY_DROP_LOOKUP[name];
      if (enemy) enemies.push(enemy);
    }
    if (enemies.length) targets.set(entry.id, enemies);
  }
  return targets;
}

const ENEMIES_BY_ITEM_ID = indexBestiaryTargets([...ITEMS, ...ACCESSORIES]);
const ENEMIES_BY_RECIPE_ID = indexBestiaryTargets(TRANSMUTER_RECIPES);

interface ItemShopLinks {
  spent: boolean;
  links: { id: string; label: string }[];
}

const SPENDING_CURRENCY: Partial<Record<string, ShopEntry['currency']>> = {
  'Moogle Medal': 'Moogle Medals',
  'Gold Saucer GP': 'GP',
  Chocograss: 'Chocograss',
};

const SHOPS_BY_ITEM_ID = new Map<string, ItemShopLinks>();
for (const item of ITEMS) {
  const currency = SPENDING_CURRENCY[item.name];
  const links: ItemShopLinks['links'] = [];
  if (currency) {
    for (const shop of SHOPS) {
      if (shop.currency === currency) links.push({ id: shop.id, label: shop.name });
    }
  } else if (item.shopSources) {
    for (const source of item.shopSources) {
      const shop = SHOPS.find(({ name }) => source === name || source.startsWith(`${name} (`));
      if (shop) links.push({ id: shop.id, label: source });
    }
  }
  if (links.length) SHOPS_BY_ITEM_ID.set(item.id, { spent: Boolean(currency) || item.name === 'Golden Plume', links });
}

interface TabEntries {
  weapons: WeaponEntry;
  armor: ArmorEntry;
  accessories: AccessoryEntry;
  materia: MateriaEntry;
  transmuter: TransmuterRecipeEntry;
  items: ItemEntry;
  shops: ShopEntry;
}

type IndexedEntry<K extends ArsenalTab> = { tab: K; entry: TabEntries[K]; choice: string; haystack: string };
type SearchIndex = { [K in ArsenalTab]: IndexedEntry<K>[] };
type ArsenalRow = SearchIndex[ArsenalTab][number];

function buildSearchIndex(spoilerSafe: boolean): SearchIndex {
  function index<K extends ArsenalTab>(
    tab: K,
    entries: readonly TabEntries[K][],
    getChoice: (entry: TabEntries[K]) => string,
    getDetails: (entry: TabEntries[K]) => string,
    enemySources?: ReadonlyMap<string, readonly BestiaryDropTarget[]>,
  ): IndexedEntry<K>[] {
    return entries.map((entry) => {
      const choice = getChoice(entry);
      const enemies = enemySources?.get(entry.id)?.map((enemy) => {
        const name = spoilerSafe ? enemy.spoilerSafeName ?? enemy.name : enemy.name;
        return `${name} ${enemy.bucket}`;
      }).join(' ') ?? '';
      const haystack = foldSearch(redactSpoilers(
        `${entry.id} ${entry.name} ${choice} ${getDetails(entry)} ${enemies}`,
        spoilerSafe,
      ));
      return { tab, entry, choice, haystack };
    });
  }

  return {
    weapons: index('weapons', WEAPONS, (w) => w.character, (w) => `${w.ability} ${w.chapter} ${w.acquisition} ${w.vendorFallbackNote}`),
    armor: index('armor', ARMOR, (a) => a.tier, (a) => `${a.statsSummary} ${a.acquisition}`),
    accessories: index('accessories', ACCESSORIES, (a) => a.category, (a) => `${a.effect} ${a.acquisition} ${a.replayNotes ?? ''}`, ENEMIES_BY_ITEM_ID),
    materia: index('materia', MATERIA, (m) => m.color, (m) => `${m.copyLimit} ${m.effect} ${m.acquisition} ${m.notes ?? ''} ${m.replayNotes ?? ''}`),
    transmuter: index(
      'transmuter', TRANSMUTER_RECIPES, (r) => r.category,
      (r) => `Lv. ${r.craftLevel} Level ${r.craftLevel} ${r.materials} ${r.chipSource}`,
      ENEMIES_BY_RECIPE_ID,
    ),
    items: index(
      'items', ITEMS, (item) => item.category,
      (item) => `${item.effect} ${item.acquisition} ${SHOPS_BY_ITEM_ID.get(item.id)?.links.map(({ label }) => label).join(' ') ?? ''}`,
      ENEMIES_BY_ITEM_ID,
    ),
    shops: index('shops', SHOPS, (s) => s.currency, (s) => (
      `${s.regionOrHub} ${s.notes ?? ''} ${s.stock.map((row) => `${row.item} ${row.price} ${row.condition ?? ''}`).join(' ')}`
    )),
  };
}

function CatalogField({ label, text, spoilerSafe, allowReveal }: {
  label: string;
  text: string;
  spoilerSafe: boolean;
  allowReveal?: boolean;
}) {
  return (
    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
      <strong className="text-[var(--text-primary)]">{label}: </strong>
      <SpoilerText text={text} spoilerSafe={spoilerSafe} allowReveal={allowReveal} />
    </p>
  );
}

const ENEMY_SOURCE_PREVIEW_COUNT = 6;

function EnemySources({ enemies, spoilerSafe, onNavigateToTarget }: {
  enemies: readonly BestiaryDropTarget[];
  spoilerSafe: boolean;
  onNavigateToTarget: NavigateTarget;
}) {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = enemies.length > ENEMY_SOURCE_PREVIEW_COUNT;
  const visible = canCollapse && !expanded ? enemies.slice(0, ENEMY_SOURCE_PREVIEW_COUNT) : enemies;

  return (
    <div className="space-y-2 border-t border-[var(--border-subtle)] pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
          Enemy Intel Drop Sources ({enemies.length})
        </p>
        {canCollapse && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => setExpanded((prev) => !prev)}
            className="atlas-btn-ghost atlas-touch px-2.5 py-1 text-xs font-semibold"
          >
            {expanded ? 'Show fewer' : `Show all ${enemies.length} enemies`}
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {visible.map((enemy) => (
          <button key={enemy.id} type="button" onClick={() => onNavigateToTarget('bestiary', enemy.id)}
            className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold">
            <AssessReticleIcon className="h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]" />
            <span className="sr-only">Open Enemy Intel: </span>
            <SpoilerText safeText={enemy.spoilerSafeName ?? enemy.name} realText={enemy.name} spoilerSafe={spoilerSafe} />
            <span className="text-[var(--text-muted)]">{enemy.bucket}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ShopStock({ shop, spoilerSafe }: { shop: ShopEntry; spoilerSafe: boolean }) {
  return (
    <>
      <p className="font-semibold text-[var(--accent-ocean-strong)]"><SpoilerText text={shop.regionOrHub} spoilerSafe={spoilerSafe} /></p>
      {shop.notes && <p className="atlas-inset p-3 text-sm"><SpoilerText text={shop.notes} spoilerSafe={spoilerSafe} allowReveal /></p>}
      <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table aria-labelledby={`${shop.id}-title`} className="w-full table-fixed text-left text-xs sm:text-sm">
          <thead className="bg-[var(--bg-inset)] font-mono text-xs text-[var(--text-secondary)]">
            <tr>
              <th scope="col" className="w-5/12 break-words px-2 py-2 sm:px-3">Stocked Item</th>
              <th scope="col" className="w-1/4 break-words px-2 py-2 sm:px-3">Price</th>
              <th scope="col" className="break-words px-2 py-2 sm:px-3">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {shop.stock.map((row) => (
              <tr key={`${row.item}-${row.price}-${row.condition ?? ''}`} className="align-top">
                <th scope="row" className="break-words px-2 py-2 font-semibold sm:px-3"><SpoilerText text={row.item} spoilerSafe={spoilerSafe} /></th>
                <td className="break-words px-2 py-2 font-mono text-[var(--accent-emerald-strong)] sm:px-3">{row.price}</td>
                <td className="break-words px-2 py-2 text-[var(--text-secondary)] sm:px-3">
                  {row.condition ? <SpoilerText text={row.condition} spoilerSafe={spoilerSafe} /> : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const ArsenalCard = memo(function ArsenalCard({ row, spoilerSafe, mastered, toggleChecked, onNavigateToTarget }: {
  row: ArsenalRow;
  spoilerSafe: boolean;
  mastered: boolean;
  toggleChecked: (id: string) => void;
  onNavigateToTarget: NavigateTarget;
}) {
  const { tab, entry } = row;
  let body: ReactNode;
  switch (tab) {
    case 'weapons':
      body = <WeaponDossierBody weapon={entry} details={WEAPON_DETAILS[entry.id]!} spoilerSafe={spoilerSafe} showCharacter={false} />;
      break;
    case 'armor':
      body = (
        <>
          <p className="font-mono text-xs font-semibold text-[var(--accent-emerald-strong)]">{entry.statsSummary}</p>
          <CatalogField label="How to get it" text={entry.acquisition} spoilerSafe={spoilerSafe} allowReveal />
        </>
      );
      break;
    case 'accessories':
    case 'materia':
    case 'items': {
      const enemies = ENEMIES_BY_ITEM_ID.get(entry.id);
      const shops = tab === 'items' ? SHOPS_BY_ITEM_ID.get(entry.id) : undefined;
      body = (
        <>
          <CatalogField label="Effect" text={entry.effect} spoilerSafe={spoilerSafe} />
          {tab === 'materia' && <CatalogField label="Copy limit" text={entry.copyLimit} spoilerSafe={spoilerSafe} />}
          <CatalogField label="How to get it" text={entry.acquisition} spoilerSafe={spoilerSafe} allowReveal />
          {tab === 'materia' && entry.notes && <CatalogField label="Note" text={entry.notes} spoilerSafe={spoilerSafe} allowReveal />}
          {(tab === 'materia' || tab === 'accessories') && entry.replayNotes && (
            <CatalogField label="Endgame / Replay Note" text={entry.replayNotes} spoilerSafe={spoilerSafe} allowReveal />
          )}
          {enemies && <EnemySources enemies={enemies} spoilerSafe={spoilerSafe} onNavigateToTarget={onNavigateToTarget} />}
          {shops && (
            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-2">
              <p className="font-mono text-xs font-semibold text-[var(--text-secondary)]">{shops.spent ? 'Spent / Used at Shops' : 'Available at Shops'}</p>
              <div className="flex flex-wrap gap-2">
                {shops.links.map(({ id, label }) => (
                  <button key={id} type="button" onClick={() => onNavigateToTarget('arsenal', id)}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold">
                    <MoogleShopIcon className="h-4 w-4 shrink-0 text-[var(--accent-emerald-strong)]" />
                    <span className="sr-only">Open shop: </span>
                    <SpoilerText text={label} spoilerSafe={spoilerSafe} />
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      );
      break;
    }
    case 'transmuter': {
      const enemies = ENEMIES_BY_RECIPE_ID.get(entry.id);
      body = (
        <>
          <p className="font-mono text-xs font-bold text-[var(--accent-gold-strong)]">Craftsmanship Lv. {entry.craftLevel}</p>
          <div className="atlas-inset p-2.5"><CatalogField label="Materials" text={entry.materials} spoilerSafe={spoilerSafe} /></div>
          <CatalogField label="How to unlock" text={entry.chipSource} spoilerSafe={spoilerSafe} allowReveal />
          {enemies && <EnemySources enemies={enemies} spoilerSafe={spoilerSafe} onNavigateToTarget={onNavigateToTarget} />}
        </>
      );
      break;
    }
    case 'shops':
      body = <ShopStock shop={entry} spoilerSafe={spoilerSafe} />;
      break;
  }

  const badge = tab === 'materia' ? MATERIA_BADGES[entry.color] : tab === 'transmuter' || tab === 'shops' ? 'atlas-badge-gold' : 'atlas-badge-ocean';
  return (
    <article id={entry.id} tabIndex={-1} aria-labelledby={`${entry.id}-title`} className="atlas-card space-y-3 p-4">
      <div className="flex items-center gap-2">
        {tab === 'weapons' && <AtlasCheckbox checked={mastered} onChange={() => toggleChecked(entry.id)}
          ariaLabel={`Mark ${entry.ability} (${entry.name}) as mastered`} />}
        <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-2">
          <h3 id={`${entry.id}-title`} className="font-atlas text-base font-bold">
            <SpoilerText text={entry.name} spoilerSafe={spoilerSafe} />
          </h3>
          <span className={`${badge} rounded px-2 py-0.5 font-mono text-xs font-semibold`}>{row.choice}</span>
        </div>
      </div>
      {body}
    </article>
  );
});

export function ArsenalTransmuterView({
  pendingNav,
  onConsumeNav,
  onNavigateToTarget,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
  onNavigateToTarget: NavigateTarget;
}) {
  const { state, toggleChecked, setHideCompleted } = useGuideProgress();
  const { spoilerSafe, platform, hideCompleted: hideMastered } = state.preferences;
  const [activeTab, setActiveTab] = useState<ArsenalTab>('weapons');
  const [tabFilters, setTabFilters] = useState<Partial<Record<ArsenalTab, DirectoryFilters>>>({});
  const filters = tabFilters[activeTab] ?? DEFAULT_FILTERS;
  const [pageLimits, setPageLimits] = useState<Partial<Record<PagedTab, number>>>({});
  const pageLimit = isPagedTab(activeTab) ? pageLimits[activeTab] ?? PAGE_SIZE : undefined;
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const info = TAB_INFO[activeTab];

  const { weaponsDone, weaponsTotal } = useMemo(() => getProgressSummary(state.checked, platform), [state.checked, platform]);
  const foldedHaystacks = useMemo(() => buildSearchIndex(spoilerSafe), [spoilerSafe]);
  const tokens = useMemo(() => tokenizeQuery(filters.query), [filters.query]);
  const matches = useMemo(() => {
    const entries = foldedHaystacks[activeTab];
    const limited = activeTab === 'materia' && filters.limitedOnly;
    if (filters.choice === 'All' && !limited && tokens.length === 0) {
      return entries;
    }
    return entries.filter((row) => (
      (filters.choice === 'All' || row.choice === filters.choice) &&
      (!limited || row.tab !== 'materia' || !row.entry.copyLimit.startsWith('Unlimited')) &&
      matchesFoldedTokens(row.haystack, tokens)
    ));
  }, [foldedHaystacks, activeTab, filters.choice, filters.limitedOnly, tokens]);

  const checkedForHide = activeTab === 'weapons' && hideMastered ? state.checked : null;
  const visibleEntries = useMemo(() => checkedForHide
    ? matches.filter(({ entry }) => entry.id === forcedVisibleId || !checkedForHide[entry.id])
    : matches,
  [matches, checkedForHide, forcedVisibleId]);
  const page = useMemo(() => pageLimit !== undefined && visibleEntries.length > pageLimit
    ? visibleEntries.slice(0, pageLimit)
    : visibleEntries,
  [pageLimit, visibleEntries]);

  useEffect(() => {
    if (pendingNav?.view !== 'arsenal') return;
    const requestedId = pendingNav.anchorId;
    if (!requestedId) {
      onConsumeNav();
      return;
    }
    // Item records use their catalog IDs, including for links written with the long prefix.
    const anchor = requestedId.replace(/^item-/, TAB_INFO.items.prefix);
    const tab = tabForAnchor(anchor);
    if (tab) {
      setActiveTab(tab);
      setTabFilters((current) => ({ ...current, [tab]: DEFAULT_FILTERS }));
      setForcedVisibleId(tab === 'weapons' && anchor !== 'arsenal-panel-weapons' ? anchor : null);
      if (isPagedTab(tab)) {
        const targetIndex = PAGED_CATALOGS[tab].findIndex((entry) => entry.id === anchor);
        const limit = Math.max(PAGE_SIZE, Math.ceil((targetIndex + 1) / PAGE_SIZE) * PAGE_SIZE);
        setPageLimits((current) => ({ ...current, [tab]: limit }));
      }
    }
    return scheduleAnchorFocus(anchor, onConsumeNav, { fallbackId: tab ? `arsenal-panel-${tab}` : 'arsenal-top' });
  }, [pendingNav, onConsumeNav]);

  function updateFilters(patch: Partial<DirectoryFilters>) {
    setTabFilters((current) => ({
      ...current,
      [activeTab]: { ...(current[activeTab] ?? DEFAULT_FILTERS), ...patch },
    }));
    if (isPagedTab(activeTab)) setPageLimits((current) => ({ ...current, [activeTab]: PAGE_SIZE }));
    if (activeTab === 'weapons') setForcedVisibleId(null);
  }

  function resetFilters() {
    updateFilters(DEFAULT_FILTERS);
    if (activeTab === 'weapons' && hideMastered) setHideCompleted(false);
  }

  return (
    <div className="space-y-5">
      <header data-survey="violet" className="atlas-card atlas-titleplate space-y-4 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="space-y-2">
            <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
              <span className="rebirth-ribbon font-bold">
                <MateriaArsenalIcon className="h-3.5 w-3.5 shrink-0" />
                <span>A5 · Materia &amp; Gear</span>
              </span>
              <span className="atlas-panel-label">Weapons, Materia, Item Transmuter &amp; Shops</span>
            </p>
            <h1 id="arsenal-top" tabIndex={-1} className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">Arsenal, Transmuter &amp; Shops</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Master seven weapon abilities per hero. Browse all {ARMOR.length} armor pieces and {ACCESSORIES.length} accessories, find limited Materia, or trace a recipe to enemies and shops.
            </p>
          </div>
          <div className="atlas-inset space-y-2 p-3 lg:min-w-64">
            <p className="flex flex-wrap justify-between gap-2 font-mono text-xs font-medium">
              <span id="weapons-progress-label">Weapon Abilities Mastered</span>
              <span className="text-[var(--accent-gold-strong)]">{weaponsDone} / {weaponsTotal}</span>
            </p>
            <SurveyMeterSvg
              value={weaponsDone}
              max={weaponsTotal}
              tone="gold"
              ariaLabelledBy="weapons-progress-label"
            />
            <p className="text-xs text-[var(--text-secondary)]">Well-Rounded also requires every Folio Limit Break.</p>
          </div>
        </div>
        <div role="tablist" aria-label="Arsenal catalogs"
          onKeyDown={(e) => handleTabListKeyDown(e, TABS, activeTab, setActiveTab, 'arsenal')}
          className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          {TABS.map((tab) => {
            const selected = activeTab === tab;
            return (
              <button key={tab} id={`arsenal-tab-${tab}`} type="button" role="tab" aria-selected={selected}
                aria-controls={selected ? `arsenal-panel-${tab}` : undefined} tabIndex={selected ? 0 : -1}
                onClick={() => setActiveTab(tab)} className={`atlas-touch px-3 py-2 text-sm ${selected ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                {TAB_INFO[tab].label} <span className="ml-1 font-mono text-xs text-[var(--text-secondary)]">{TAB_INFO[tab].count}</span>
              </button>
            );
          })}
        </div>
      </header>

      <section id={`arsenal-panel-${activeTab}`} role="tabpanel" aria-labelledby={`arsenal-tab-${activeTab}`} tabIndex={-1} className="space-y-4">
        {activeTab === 'armor' && (
          <p className="atlas-callout-ocean p-3 text-sm">
            <strong>68 armor pieces across editions:</strong> The count includes Warmage&apos;s Armband at Crow&apos;s Nest, the Digital Deluxe Orchid Bracelet, and Enhanced upgrades as separate pieces.
          </p>
        )}
        {activeTab === 'materia' && (
          <p className="atlas-callout-crimson p-3 text-sm">
            <strong>Before using Max Materia Levels:</strong> Level up one orb normally to earn <em>A Materia World</em>.
            The setting permanently maxes non-summon Materia on that save.
          </p>
        )}
        {activeTab === 'transmuter' && (
          <p className="atlas-callout-gold p-3 text-sm">
            <strong>Craftsmanship Lv. 1–17:</strong> Only the first craft of each recipe earns Craftsmanship XP.
            The three Genji pieces unlock at Lv. 16 and need Hard Mode Classified Intel drops and six Pirate Jetsam apiece.
          </p>
        )}

        <div className="atlas-card space-y-3 p-4">
          <h2 className="font-atlas text-lg font-bold">{info.heading}</h2>
          {activeTab === 'weapons' && (
            <p className="text-sm text-[var(--text-secondary)]">
              Fixed costs are 1–2 ATB. Some abilities spend all available charges. Check the in-game ability tooltip after an update.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto] lg:items-end">
            <label className="space-y-1 text-sm font-semibold">
              <span>Search {info.label.toLowerCase()}</span>
              <input type="search" value={filters.query} onChange={(e) => updateFilters({ query: e.target.value })}
                placeholder={info.searchHint} className="atlas-control block w-full px-3 text-sm font-normal" />
            </label>
            <label className="space-y-1 text-sm font-semibold">
              <span>{info.filter}</span>
              <select value={filters.choice} onChange={(e) => updateFilters({ choice: e.target.value })}
                className="atlas-control block w-full px-2 text-sm font-normal">
                <option>All</option>
                {info.choices.map((choice) => <option key={choice}>{choice}</option>)}
              </select>
            </label>
            {activeTab === 'weapons' && (
              <button type="button" aria-pressed={hideMastered} onClick={() => {
                setHideCompleted(!hideMastered);
                setForcedVisibleId(null);
              }} className={`atlas-touch px-3 py-2 text-sm ${hideMastered ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                Hide Mastered
              </button>
            )}
            {activeTab === 'materia' && (
              <button type="button" aria-pressed={filters.limitedOnly} onClick={() => updateFilters({ limitedOnly: !filters.limitedOnly })}
                className={`atlas-touch px-3 py-2 text-sm ${filters.limitedOnly ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                Strictly Limited Only
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">Showing {page.length} of {visibleEntries.length} matching entries</p>
            {(filters.query || filters.choice !== 'All' || filters.limitedOnly || (activeTab === 'weapons' && hideMastered)) && (
              <button type="button" onClick={resetFilters} className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-semibold">Reset filters</button>
            )}
          </div>
        </div>

        {page.length === 0 ? (
          <p className="atlas-inset p-5 text-sm text-[var(--text-secondary)]">No matches in {info.label.toLowerCase()}. Try another search or clear the filters.</p>
        ) : (
          <div className={`grid gap-3 ${activeTab !== 'shops' ? 'lg:grid-cols-2' : ''}`}>
            {page.map((row) => (
              <ArsenalCard key={row.entry.id} row={row} spoilerSafe={spoilerSafe}
                mastered={row.tab === 'weapons' && Boolean(state.checked[row.entry.id])}
                toggleChecked={toggleChecked} onNavigateToTarget={onNavigateToTarget} />
            ))}
          </div>
        )}
        {isPagedTab(activeTab) && page.length < visibleEntries.length && (
          <button
            type="button"
            onClick={() => {
              const nextFirstId = visibleEntries[page.length]?.entry.id;
              const nextLimit = (pageLimits[activeTab] ?? PAGE_SIZE) + PAGE_SIZE;
              setPageLimits((current) => ({ ...current, [activeTab]: nextLimit }));
              if (nextFirstId) {
                scheduleAnchorFocus(nextFirstId, () => {});
              }
            }}
            className="atlas-btn-primary atlas-touch w-full px-4 py-2 text-sm sm:w-auto"
          >
            Load {Math.min(PAGE_SIZE, visibleEntries.length - page.length)} more {info.label}
          </button>
        )}
      </section>

      <ScratchpadBox noteKey="arsenal-transmuter-notes" label="Arsenal, Materia & Transmuter Notes"
        placeholder="Track weapons to master, Materia locations, or crafting materials you still need…" />
    </div>
  );
}
