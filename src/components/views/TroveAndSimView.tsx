import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Coins,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import { calcProgressPercent, getProgressSummary } from '../../data/progressIds';
import {
  ARENA_BOUTS,
  COMBAT_SIM_BOUTS,
  MINIGAME_THRESHOLDS,
  PIANO_SONGS,
  PLAY_LOG_19_ROWS,
  PROGRESSION_CAPS,
  QUEENS_BLOOD_CARDS,
  QUEENS_BLOOD_SUMMARY,
  TREASURE_TROVE_ITEMS,
  WEAPON_MANUSCRIPTS,
} from '../../data/troveMinigamesSim';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { flattenGuideGroupText, foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type {
  ArenaBoutEntry,
  CombatSimEntry,
  ManuscriptEntry,
  PianoSongEntry,
  QueensBloodCardEntry,
  TreasureTroveEntry,
} from '../../types/guide';
import { EndgameVrAndTroveSvg } from '../svg/EndgameVrAndTroveSvg';
import { SurveyMeterSvg } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import {
  ChadleyVrSimIcon,
  FolioConstellationIcon,
  GoldSaucerTroveIcon,
  PianoScoreIcon,
  PlayLogTrophyIcon,
  QueensBloodCardIcon,
} from '../ui/GameIcons';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import {
  ArenaBoutDossierBody,
  CombatSimDossierBody,
  ManuscriptDossierBody,
  PianoDossierBody,
  QueensBloodCardDossierBody,
  StrategyGuideDrawer,
  TreasureTroveDossierBody,
} from './entryBodies';

type TroveCategoryFilter = 'All' | TreasureTroveEntry['category'];
type ManuscriptCharFilter = 'All' | ManuscriptEntry['character'];
type ManuscriptDiffFilter = 'All' | ManuscriptEntry['difficulty'];
type CombatBout = CombatSimEntry | ArenaBoutEntry;
type BoutVenue = CombatSimEntry['terminal'] | ArenaBoutEntry['venue'];
type BoutVenueFilter = 'All' | BoutVenue;
type CardRarityFilter = 'All' | QueensBloodCardEntry['rarity'];
type CardSourceFilter = 'All' | QueensBloodCardEntry['sourceType'];

const PAGE_SIZE = 40;
const TROVE_TABS = [
  { id: 'trove', label: 'Treasure Trove', icon: GoldSaucerTroveIcon },
  { id: 'minigames', label: 'Piano & Minigames', icon: PianoScoreIcon },
  { id: 'cards', label: `Queen’s Blood (${QUEENS_BLOOD_CARDS.length})`, icon: QueensBloodCardIcon },
  { id: 'manuscripts', label: 'Manuscripts & Caps', icon: FolioConstellationIcon },
  { id: 'vr', label: 'Combat Sim & Arenas', icon: ChadleyVrSimIcon },
  { id: 'playlog', label: '19-Row Play Log', icon: PlayLogTrophyIcon },
] as const;
type TroveSubTab = (typeof TROVE_TABS)[number]['id'];
const TROVE_TAB_IDS = TROVE_TABS.map((tab) => tab.id);

const TROVE_CATEGORIES: readonly TroveCategoryFilter[] = [
  'All',
  'Regional Minigames',
  'Gold Saucer Minigames',
  "Queen's Blood",
  'Loveless & Story',
  'Protorelic & Combat Sim',
  'Exploration & Buried Figures',
];

const MANUSCRIPT_CHARACTERS: readonly ManuscriptCharFilter[] = [
  'All',
  'Cloud',
  'Barret',
  'Tifa',
  'Aerith',
  'Red XIII',
  'Yuffie',
  'Cait Sith',
];

const MANUSCRIPT_DIFFICULTIES: readonly ManuscriptDiffFilter[] = ['All', 'Any', 'Hard Only'];
const CARD_RARITIES: readonly CardRarityFilter[] = ['All', 'Standard', 'Legendary'];
const CARD_SOURCE_TYPES: readonly CardSourceFilter[] = ['All', ...new Set(QUEENS_BLOOD_CARDS.map((card) => card.sourceType))];
const DEFAULT_CARD_FILTERS: { query: string; rarity: CardRarityFilter; sourceType: CardSourceFilter } = {
  query: '', rarity: 'All', sourceType: 'All',
};

const COMBAT_BOUTS: readonly CombatBout[] = [...COMBAT_SIM_BOUTS, ...ARENA_BOUTS];
const BOUT_VENUES = ['All', 'Chadley', 'Shinra Manor', 'Musclehead Colosseum', 'Beast Battleground'] as const;
const BOUT_VENUE_LABELS: Record<BoutVenueFilter, string> = {
  All: 'All',
  Chadley: 'Chadley VR',
  'Shinra Manor': 'Shinra Manor VR',
  'Musclehead Colosseum': 'Musclehead Colosseum',
  'Beast Battleground': 'Beast Battleground',
};
const BOUT_VENUE_COUNTS: Record<BoutVenueFilter, number> = {
  All: COMBAT_BOUTS.length,
  Chadley: 0,
  'Shinra Manor': 0,
  'Musclehead Colosseum': 0,
  'Beast Battleground': 0,
};
const BOUT_TIERS_BY_VENUE: Record<BoutVenueFilter, string[]> = {
  All: ['All'],
  Chadley: ['All'],
  'Shinra Manor': ['All'],
  'Musclehead Colosseum': ['All'],
  'Beast Battleground': ['All'],
};
for (const bout of COMBAT_BOUTS) {
  const venue = getBoutVenue(bout);
  BOUT_VENUE_COUNTS[venue] += 1;
  if (!BOUT_TIERS_BY_VENUE.All.includes(bout.tier)) BOUT_TIERS_BY_VENUE.All.push(bout.tier);
  if (!BOUT_TIERS_BY_VENUE[venue].includes(bout.tier)) BOUT_TIERS_BY_VENUE[venue].push(bout.tier);
}

function getBoutVenue(bout: CombatBout): BoutVenue {
  return 'terminal' in bout ? bout.terminal : bout.venue;
}

const GP_EXCHANGE_ITEMS = TREASURE_TROVE_ITEMS.filter((item) => item.gpCost !== undefined);
const TOTAL_GP_COST = GP_EXCHANGE_ITEMS.reduce((sum, item) => sum + (item.gpCost ?? 0), 0);
const REQUIRED_PIANO_SONGS = PIANO_SONGS.filter((song) => song.requiredForTrophy);
const ANY_MS_COUNT = WEAPON_MANUSCRIPTS.filter((m) => m.difficulty === 'Any').length;
const HARD_MS_COUNT = WEAPON_MANUSCRIPTS.filter((m) => m.difficulty === 'Hard Only').length;

const PLAY_LOG_SECTIONS = [
  {
    id: 'playlog-exploration',
    title: 'Exploration Counters',
    accent: 'text-[var(--accent-ocean-strong)]',
    badgeClass: 'atlas-badge-ocean',
    offset: 1,
    rows: PLAY_LOG_19_ROWS.filter((row) => row.category === 'Exploration'),
  },
  {
    id: 'playlog-combat',
    title: 'Combat Counters',
    accent: 'text-[var(--accent-crimson-strong)]',
    badgeClass: 'atlas-badge-crimson',
    offset: 11,
    rows: PLAY_LOG_19_ROWS.filter((row) => row.category === 'Combat'),
  },
] as const;

const PLAY_LOG_REQUIRED = PLAY_LOG_19_ROWS.filter((r) => r.platinumRequirement === 'Required').length;
const PLAY_LOG_PARTIAL = PLAY_LOG_19_ROWS.filter((r) => r.platinumRequirement === 'Partial').length;
const PLAY_LOG_ONLY = PLAY_LOG_19_ROWS.filter((r) => r.platinumRequirement === 'Play Log Only').length;

function tabForAnchor(anchor: string): TroveSubTab {
  const panel = TROVE_TAB_IDS.find((tab) => anchor === `trove-panel-${tab}`);
  if (panel) return panel;
  if (anchor.startsWith('trove-')) return 'trove';
  if (anchor.startsWith('piano-') || anchor.startsWith('mg-')) return 'minigames';
  if (anchor.startsWith('qb-')) return 'cards';
  if (anchor.startsWith('ms-')) return 'manuscripts';
  if (/^(?:vr|sm|col|bb)-/.test(anchor)) return 'vr';
  return 'playlog';
}

function limitCoveringAnchor(
  list: readonly { id: string }[],
  anchor: string,
  checkedForHide: Record<string, true> | null,
): number {
  let visibleBefore = 0;
  for (const { id } of list) {
    if (id === anchor) return (Math.floor(visibleBefore / PAGE_SIZE) + 1) * PAGE_SIZE;
    if (!checkedForHide?.[id]) visibleBefore += 1;
  }
  return PAGE_SIZE;
}

function PillGroup<T extends string>({
  ariaLabel,
  options,
  active,
  onSelect,
  formatLabel,
}: {
  ariaLabel: string;
  options: readonly T[];
  active: T;
  onSelect: (value: T) => void;
  formatLabel?: (value: T) => string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-1.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={active === option}
          onClick={() => onSelect(option)}
          className={`atlas-touch px-3 py-1.5 text-xs font-semibold ${
            active === option ? 'atlas-btn-active' : 'atlas-btn-ghost'
          }`}
        >
          {formatLabel ? formatLabel(option) : option}
        </button>
      ))}
    </div>
  );
}

const TroveCard = memo(function TroveCard({
  item,
  title,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  item: TreasureTroveEntry;
  title: string;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const handleToggle = useCallback(() => toggleChecked(item.id), [item.id, toggleChecked]);
  return (
    <article id={item.id} tabIndex={-1} data-survey="gold" className="atlas-card flex items-start gap-2.5 p-3.5">
      <AtlasCheckbox
        checked={checked}
        onChange={handleToggle}
        ariaLabel={`Mark Treasure Trove #${item.number} ${title} collected`}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold leading-snug text-[var(--text-primary)]">
          <SpoilerRevealTitle
            safeText={item.spoilerSafeName}
            realText={item.name}
            itemLabel={`Treasure Trove #${item.number}`}
            spoilerSafe={spoilerSafe}
          />
        </h3>
        <TreasureTroveDossierBody item={item} spoilerSafe={spoilerSafe} />
      </div>
    </article>
  );
});

const PianoCard = memo(function PianoCard({
  song,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  song: PianoSongEntry;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const handleToggle = useCallback(() => toggleChecked(song.id), [song.id, toggleChecked]);
  const title = safeTitle(song.title, song.spoilerSafeTitle, spoilerSafe);
  return (
    <article id={song.id} tabIndex={-1} className="atlas-card flex items-start gap-2.5 p-3.5">
      <AtlasCheckbox
        checked={checked}
        onChange={handleToggle}
        ariaLabel={`Mark Piano Sheet #${song.number} ${title} complete`}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold leading-snug text-[var(--text-primary)]">
          <SpoilerRevealTitle
            safeText={song.spoilerSafeTitle ?? song.title}
            realText={song.title}
            spoilerSafe={spoilerSafe}
          />
        </h3>
        <PianoDossierBody song={song} spoilerSafe={spoilerSafe} />
      </div>
    </article>
  );
});

const ManuscriptCard = memo(function ManuscriptCard({
  ms,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  ms: ManuscriptEntry;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const handleToggle = useCallback(() => toggleChecked(ms.id), [ms.id, toggleChecked]);
  return (
    <article id={ms.id} tabIndex={-1} data-survey="violet" className="atlas-card flex items-start gap-2.5 p-3.5">
      <AtlasCheckbox
        checked={checked}
        onChange={handleToggle}
        ariaLabel={`Mark ${ms.title} for ${ms.character} collected`}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold leading-snug text-[var(--text-primary)]">
          {ms.title}
        </h3>
        <ManuscriptDossierBody ms={ms} spoilerSafe={spoilerSafe} />
      </div>
    </article>
  );
});

const CombatBoutCard = memo(function CombatBoutCard({
  bout,
  title,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  bout: CombatBout;
  title: string;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const handleToggle = useCallback(() => toggleChecked(bout.id), [bout.id, toggleChecked]);
  const boutSurvey =
    'terminal' in bout && bout.tier !== 'Brutal Challenge' && bout.tier !== 'Legendary Bout'
      ? 'ocean'
      : 'crimson';
  return (
    <article id={bout.id} tabIndex={-1} data-survey={boutSurvey} className="atlas-card flex items-start gap-2.5 p-3.5">
      <AtlasCheckbox
        checked={checked}
        onChange={handleToggle}
        ariaLabel={`Mark ${BOUT_VENUE_LABELS[getBoutVenue(bout)]} bout ${title} cleared`}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold leading-snug text-[var(--text-primary)]">
          <SpoilerRevealTitle
            safeText={bout.spoilerSafeName}
            realText={bout.name}
            spoilerSafe={spoilerSafe}
          />
        </h3>
        {'terminal' in bout
          ? <CombatSimDossierBody bout={bout} spoilerSafe={spoilerSafe} />
          : <ArenaBoutDossierBody bout={bout} spoilerSafe={spoilerSafe} />}
      </div>
    </article>
  );
});

const QueensBloodCard = memo(function QueensBloodCard({
  card,
  title,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  card: QueensBloodCardEntry;
  title: string;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const handleToggle = useCallback(() => toggleChecked(card.id), [card.id, toggleChecked]);
  return (
    <article id={card.id} tabIndex={-1} data-survey="crimson" className="atlas-card flex items-start gap-2.5 p-3.5">
      <AtlasCheckbox checked={checked} onChange={handleToggle} ariaLabel={`Mark card #${card.cardNumber} ${title} collected`} />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold leading-snug text-[var(--text-primary)]">
          <SpoilerRevealTitle
            safeText={card.spoilerSafeName}
            realText={card.name}
            itemLabel={`Queen's Blood card #${card.cardNumber}`}
            spoilerSafe={spoilerSafe}
          />
        </h3>
        <QueensBloodCardDossierBody card={card} spoilerSafe={spoilerSafe} />
      </div>
    </article>
  );
});

function LoadMoreBar({
  visibleCount,
  totalCount,
  noun,
  nextFocusId,
  onLoadMore,
}: {
  visibleCount: number;
  totalCount: number;
  noun: string;
  nextFocusId?: string;
  onLoadMore: () => void;
}) {
  if (visibleCount >= totalCount) return null;
  const remaining = totalCount - visibleCount;
  return (
    <div className="flex justify-center pt-1">
      <button
        type="button"
        onClick={() => {
          onLoadMore();
          if (nextFocusId) {
            scheduleAnchorFocus(nextFocusId, () => {});
          }
        }}
        className="atlas-btn-primary atlas-touch px-4 py-2 text-xs"
      >
        Show Next {Math.min(PAGE_SIZE, remaining)} {noun} ({remaining} remaining)
      </button>
    </div>
  );
}

export function TroveAndSimView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, setHideCompleted } = useGuideProgress();
  const { spoilerSafe, hideCompleted } = state.preferences;

  const [activeTab, setActiveTab] = useState<TroveSubTab>('trove');
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideStateRef = useRef({ checked: state.checked, hide: hideCompleted });

  useEffect(() => {
    hideStateRef.current = { checked: state.checked, hide: hideCompleted };
  }, [state.checked, hideCompleted]);

  const [troveCategory, setTroveCategory] = useState<TroveCategoryFilter>('All');
  const [troveQuery, setTroveQuery] = useState('');
  const [troveLimit, setTroveLimit] = useState(PAGE_SIZE);

  const [minigameQuery, setMinigameQuery] = useState('');
  const [cardFilters, setCardFilters] = useState(DEFAULT_CARD_FILTERS);
  const [cardLimit, setCardLimit] = useState(PAGE_SIZE);

  const [msCharacter, setMsCharacter] = useState<ManuscriptCharFilter>('All');
  const [msDifficulty, setMsDifficulty] = useState<ManuscriptDiffFilter>('All');
  const [msQuery, setMsQuery] = useState('');
  const [msLimit, setMsLimit] = useState(PAGE_SIZE);

  const [vrVenue, setVrVenue] = useState<BoutVenueFilter>('All');
  const [vrTier, setVrTier] = useState('All');
  const [vrQuery, setVrQuery] = useState('');
  const [vrLimit, setVrLimit] = useState(PAGE_SIZE);

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform),
    [state.checked, state.preferences.platform],
  );

  const gpStats = useMemo(() => {
    let remainingGp = 0;
    let doneCount = 0;
    for (let i = 0; i < GP_EXCHANGE_ITEMS.length; i += 1) {
      const item = GP_EXCHANGE_ITEMS[i]!;
      if (state.checked[item.id]) doneCount += 1;
      else remainingGp += item.gpCost ?? 0;
    }
    return { remainingGp, doneCount, totalCount: GP_EXCHANGE_ITEMS.length };
  }, [state.checked]);

  const pianoRequiredDone = useMemo(
    () => REQUIRED_PIANO_SONGS.reduce((n, song) => n + Number(Boolean(state.checked[song.id])), 0),
    [state.checked],
  );

  // Precomputed folded search haystacks keyed strictly on [spoilerSafe]
  const troveIndex = useMemo(() => TREASURE_TROVE_ITEMS.map((item) => {
    const title = safeTitle(item.name, item.spoilerSafeName, spoilerSafe);
    const details = cleanSpoilerText(`${item.requirement} ${item.bottleneckNote ?? ''}`, spoilerSafe);
    const cost = item.gpCost === undefined ? '' : `${item.gpCost} GP`;
    return {
      entry: item,
      title,
      haystack: foldSearch(`${item.id} trove ${item.number} #${item.number} ${title} ${item.category} ${item.chapter} ${cost} ${details}`),
    };
  }), [spoilerSafe]);

  const minigameHaystacks = useMemo(
    () =>
      MINIGAME_THRESHOLDS.map((mg) =>
        foldSearch(
          [
            mg.id,
            mg.name,
            mg.location,
            cleanSpoilerText(mg.tiers, spoilerSafe),
            cleanSpoilerText(mg.requiredFor100, spoilerSafe),
            cleanSpoilerText(mg.troveItems, spoilerSafe),
            cleanSpoilerText(mg.tip, spoilerSafe),
            cleanSpoilerText(flattenGuideGroupText(mg.strategyGuide), spoilerSafe),
          ].join(' '),
        ),
      ),
    [spoilerSafe],
  );

  const cardIndex = useMemo(() => QUEENS_BLOOD_CARDS.map((card) => {
    const title = safeTitle(card.name, card.spoilerSafeName, spoilerSafe);
    const details = cleanSpoilerText(`${card.chapter} ${card.acquisition}`, spoilerSafe);
    const number = String(card.cardNumber).padStart(3, '0');
    return {
      entry: card,
      title,
      haystack: foldSearch(`${card.id} #${number} ${card.cardNumber} ${title} ${card.rarity} ${card.sourceType} ${details}`),
    };
  }), [spoilerSafe]);

  const msHaystacks = useMemo(
    () =>
      WEAPON_MANUSCRIPTS.map((ms) =>
        foldSearch(
          [
            ms.id,
            ms.character,
            ms.volume,
            ms.title,
            ms.difficulty,
            ms.category,
            ms.chapter,
            safeTitle(ms.source, ms.spoilerSafeSource, spoilerSafe),
          ].join(' '),
        ),
      ),
    [spoilerSafe],
  );

  const vrIndex = useMemo(() => COMBAT_BOUTS.map((bout) => {
    const title = safeTitle(bout.name, bout.spoilerSafeName, spoilerSafe);
    const venue = getBoutVenue(bout);
    const lineup = 'terminal' in bout ? `${bout.regionOrChapter} ${bout.rounds}` : bout.enemiesSummary;
    const buildText = 'terminal' in bout ? flattenGuideGroupText(bout.buildGuide) : '';
    const details = cleanSpoilerText(`${bout.tier} ${lineup} ${bout.unlockRequirement} ${bout.reward} ${bout.notes ?? ''} ${buildText}`, spoilerSafe);
    return {
      entry: bout,
      title,
      venue,
      haystack: foldSearch(`${bout.id} ${BOUT_VENUE_LABELS[venue]} ${title} ${details}`),
    };
  }), [spoilerSafe]);

  // Criteria filters independent of state.checked
  const matchingTrove = useMemo(() => {
    const tokens = tokenizeQuery(troveQuery);
    if (troveCategory === 'All' && tokens.length === 0) return troveIndex;
    return troveIndex.filter(({ entry, haystack }) => (
      (troveCategory === 'All' || entry.category === troveCategory) && matchesFoldedTokens(haystack, tokens)
    ));
  }, [troveCategory, troveIndex, troveQuery]);

  const matchingMinigames = useMemo(() => {
    const tokens = tokenizeQuery(minigameQuery);
    if (tokens.length === 0) return MINIGAME_THRESHOLDS;
    return MINIGAME_THRESHOLDS.filter((_, i) => matchesFoldedTokens(minigameHaystacks[i]!, tokens));
  }, [minigameHaystacks, minigameQuery]);

  const matchingCards = useMemo(() => {
    const { query, rarity, sourceType } = cardFilters;
    const tokens = tokenizeQuery(query);
    if (rarity === 'All' && sourceType === 'All' && tokens.length === 0) return cardIndex;
    return cardIndex.filter(({ entry, haystack }) => (
      (rarity === 'All' || entry.rarity === rarity) &&
      (sourceType === 'All' || entry.sourceType === sourceType) &&
      matchesFoldedTokens(haystack, tokens)
    ));
  }, [cardFilters, cardIndex]);

  const matchingMs = useMemo(() => {
    const tokens = tokenizeQuery(msQuery);
    if (msCharacter === 'All' && msDifficulty === 'All' && tokens.length === 0) return WEAPON_MANUSCRIPTS;
    return WEAPON_MANUSCRIPTS.filter((ms, i) => {
      if (msCharacter !== 'All' && ms.character !== msCharacter) return false;
      if (msDifficulty !== 'All' && ms.difficulty !== msDifficulty) return false;
      return matchesFoldedTokens(msHaystacks[i]!, tokens);
    });
  }, [msCharacter, msDifficulty, msHaystacks, msQuery]);

  const matchingVr = useMemo(() => {
    const tokens = tokenizeQuery(vrQuery);
    if (vrVenue === 'All' && vrTier === 'All' && tokens.length === 0) return vrIndex;
    return vrIndex.filter(({ entry, venue, haystack }) => (
      (vrVenue === 'All' || venue === vrVenue) &&
      (vrTier === 'All' || entry.tier === vrTier) && matchesFoldedTokens(haystack, tokens)
    ));
  }, [vrVenue, vrTier, vrIndex, vrQuery]);

  // Split Hide Completed filtering so checkbox toggles never re-run text search when Hide is OFF
  const checkedForHide = hideCompleted ? state.checked : null;

  const visibleTrove = useMemo(
    () =>
      checkedForHide
        ? matchingTrove.filter(({ entry }) => !checkedForHide[entry.id] || entry.id === forcedVisibleId)
        : matchingTrove,
    [checkedForHide, forcedVisibleId, matchingTrove],
  );

  const visibleCards = useMemo(
    () => checkedForHide
      ? matchingCards.filter(({ entry }) => !checkedForHide[entry.id] || entry.id === forcedVisibleId)
      : matchingCards,
    [checkedForHide, forcedVisibleId, matchingCards],
  );

  const visibleMs = useMemo(
    () =>
      checkedForHide
        ? matchingMs.filter((ms) => !checkedForHide[ms.id] || ms.id === forcedVisibleId)
        : matchingMs,
    [checkedForHide, forcedVisibleId, matchingMs],
  );

  const visibleVr = useMemo(
    () =>
      checkedForHide
        ? matchingVr.filter(({ entry }) => !checkedForHide[entry.id] || entry.id === forcedVisibleId)
        : matchingVr,
    [checkedForHide, forcedVisibleId, matchingVr],
  );

  const pagedTrove = useMemo(
    () => visibleTrove.length > troveLimit ? visibleTrove.slice(0, troveLimit) : visibleTrove,
    [visibleTrove, troveLimit],
  );
  const pagedCards = useMemo(
    () => visibleCards.length > cardLimit ? visibleCards.slice(0, cardLimit) : visibleCards,
    [visibleCards, cardLimit],
  );
  const pagedMs = useMemo(
    () => visibleMs.length > msLimit ? visibleMs.slice(0, msLimit) : visibleMs,
    [visibleMs, msLimit],
  );
  const pagedVr = useMemo(
    () => visibleVr.length > vrLimit ? visibleVr.slice(0, vrLimit) : visibleVr,
    [visibleVr, vrLimit],
  );

  useEffect(() => {
    if (pendingNav?.view !== 'trove') return;
    const anchor = pendingNav.anchorId ?? 'trove-panel-playlog';
    const tab = tabForAnchor(anchor);
    const activeCheckedForHide = hideStateRef.current.hide ? hideStateRef.current.checked : null;
    setActiveTab(tab);
    setForcedVisibleId(tab === 'minigames' || tab === 'playlog' ? null : anchor);

    switch (tab) {
      case 'trove':
        setTroveCategory('All');
        setTroveQuery('');
        setTroveLimit(limitCoveringAnchor(TREASURE_TROVE_ITEMS, anchor, activeCheckedForHide));
        break;
      case 'minigames':
        setMinigameQuery('');
        break;
      case 'cards':
        setCardFilters(DEFAULT_CARD_FILTERS);
        setCardLimit(limitCoveringAnchor(QUEENS_BLOOD_CARDS, anchor, activeCheckedForHide));
        break;
      case 'manuscripts':
        setMsCharacter('All');
        setMsDifficulty('All');
        setMsQuery('');
        setMsLimit(limitCoveringAnchor(WEAPON_MANUSCRIPTS, anchor, activeCheckedForHide));
        break;
      case 'vr':
        setVrVenue('All');
        setVrTier('All');
        setVrQuery('');
        setVrLimit(limitCoveringAnchor(COMBAT_BOUTS, anchor, activeCheckedForHide));
        break;
      case 'playlog':
        break;
    }

    const fallbackId = anchor.startsWith('qb-') ? 'qb-summary' : `trove-panel-${tab}`;
    return scheduleAnchorFocus(anchor, onConsumeNav, { fallbackId });
  }, [onConsumeNav, pendingNav]);

  const handleToggleHide = useCallback(() => {
    setForcedVisibleId(null);
    setHideCompleted(!hideCompleted);
  }, [hideCompleted, setHideCompleted]);

  function changeCardFilters(patch: Partial<typeof DEFAULT_CARD_FILTERS>) {
    setCardFilters((current) => ({ ...current, ...patch }));
    setCardLimit(PAGE_SIZE);
    setForcedVisibleId(null);
  }

  const gpOnly = troveCategory === 'GP Exchange';
  const totalCombatDone = summary.vrDone + summary.shinraSimDone + summary.colosseumDone + summary.beastBgDone;
  const noteKey =
    activeTab === 'vr'
      ? 'vr-loadouts'
      : activeTab === 'cards' || activeTab === 'minigames'
        ? 'queens-blood-notes'
        : 'trove-minigames-notes';

  return (
    <div className="space-y-5">
      {/* Atlas Masthead */}
      <header data-survey="gold" className="atlas-card atlas-titleplate p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
              <span className="rebirth-ribbon font-bold">
                <GoldSaucerTroveIcon className="h-3.5 w-3.5 shrink-0" />
                <span>A3 · Folio 03</span>
              </span>
              <span className="atlas-panel-label">Treasure Trove, Minigames, Manuscripts &amp; Combat Sim</span>
            </p>
            <h1 className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">
              Trove, Minigames, Manuscripts &amp; VR
            </h1>
            <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
              Track all 88 Johnny’s Treasure Trove items, 8 Piano sheets, 145 Queen’s Blood cards,
              112 Weapon Manuscripts, and {COMBAT_BOUTS.length} simulator and arena bouts. Use the 19-row Play Log as a reference for your in-game counters.
            </p>
            <div className="flex flex-wrap gap-2 font-mono text-[11px] font-medium">
              <span className="atlas-stamp atlas-badge-gold px-2 py-0.5">
                <GoldSaucerTroveIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Johnny&apos;s Trove · 88 Items</span>
              </span>
              <span className="atlas-stamp atlas-badge-crimson px-2 py-0.5">
                <QueensBloodCardIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Queen&apos;s Blood · #001–#145</span>
              </span>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-1 gap-2.5 sm:grid-cols-3 xl:w-[440px]">
            <div className="atlas-inset p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-secondary)]">Trove</span>
                <span className="font-mono font-medium text-[var(--accent-gold-strong)]">
                  {summary.troveDone}/{summary.troveTotal}
                </span>
              </div>
              <SurveyMeterSvg
                value={summary.troveDone}
                max={summary.troveTotal}
                tone="gold"
                ariaLabel={`Treasure Trove progress: ${summary.troveDone} of ${summary.troveTotal}`}
                className="mt-1.5"
              />
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                {calcProgressPercent(summary.troveDone, summary.troveTotal)}% ·{' '}
                {gpStats.remainingGp.toLocaleString()} GP left
              </p>
            </div>

            <div className="atlas-inset p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-secondary)]">Manuscripts</span>
                <span className="font-mono font-medium text-[var(--accent-violet-strong)]">
                  {summary.manuscriptsDone}/{summary.manuscriptsTotal}
                </span>
              </div>
              <SurveyMeterSvg
                value={summary.manuscriptsDone}
                max={summary.manuscriptsTotal}
                tone="violet"
                ariaLabel={`Weapon Manuscripts progress: ${summary.manuscriptsDone} of ${summary.manuscriptsTotal}`}
                className="mt-1.5"
              />
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                {calcProgressPercent(summary.manuscriptsDone, summary.manuscriptsTotal)}% · 50 Any /
                62 Hard
              </p>
            </div>

            <div className="atlas-inset p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-secondary)]">Sim &amp; Arenas</span>
                <span className="font-mono font-medium text-[var(--accent-crimson-strong)]">
                  {totalCombatDone}/{COMBAT_BOUTS.length}
                </span>
              </div>
              <SurveyMeterSvg
                value={totalCombatDone}
                max={COMBAT_BOUTS.length}
                tone="crimson"
                ariaLabel={`Simulator and arena bouts cleared: ${totalCombatDone} of ${COMBAT_BOUTS.length}`}
                className="mt-1.5"
              />
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                {calcProgressPercent(totalCombatDone, COMBAT_BOUTS.length)}% cleared
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Framed Endgame Convergence Schematic */}
      <div className="atlas-card overflow-x-auto p-2 sm:p-3">
        <EndgameVrAndTroveSvg />
      </div>

      <div
        role="tablist"
        aria-label="Treasure Trove, Minigames, Queen's Blood, Manuscripts, Combat Sim and Arenas, and Play Log"
        onKeyDown={(event) =>
          handleTabListKeyDown(event, TROVE_TAB_IDS, activeTab, setActiveTab, 'trove')
        }
        className="atlas-card flex flex-wrap gap-2 p-2"
      >
        {TROVE_TABS.map(({ id, label, icon: Icon }) => {
          const selected = activeTab === id;
          return (
            <button
              key={id}
              id={`trove-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={selected ? `trove-panel-${id}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(id)}
              className={`atlas-touch inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold sm:flex-none sm:text-sm ${
                selected ? 'atlas-btn-active' : 'atlas-btn-ghost'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* PANEL 1: 88 Johnny's Treasure Trove */}
      {activeTab === 'trove' && (
        <div id="trove-panel-trove" role="tabpanel" aria-labelledby="trove-tab-trove" className="space-y-4">
          <section className="atlas-card space-y-3 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="inline-flex items-center gap-2 font-atlas text-lg font-bold">
                  <GoldSaucerTroveIcon className="h-5 w-5 text-[var(--accent-gold-strong)]" />
                  <span>Johnny’s Treasure Trove (7-Star Hotel · 88 Items)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  <SpoilerText
                    text="Collecting all 88 awards Gold Trophy 7-Star Hotel and unlocks Piano Sheet #8 (One-Winged Angel)."
                    spoilerSafe={spoilerSafe}
                  />
                </p>
              </div>
              <div role="status" className="atlas-callout-gold shrink-0 px-3 py-2 font-mono text-xs">
                <p className="font-bold text-[var(--accent-gold-strong)]">
                  {gpStats.remainingGp.toLocaleString()} GP left / {TOTAL_GP_COST.toLocaleString()} GP
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  GP Exchange: {gpStats.doneCount}/{gpStats.totalCount} claimed
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={troveQuery}
                  onChange={(e) => {
                    setTroveQuery(e.target.value);
                    setTroveLimit(PAGE_SIZE);
                    setForcedVisibleId(null);
                  }}
                  aria-label="Search Johnny's Treasure Trove"
                  placeholder="Search Trove #1–#88 by name, minigame, chapter, or GP cost…"
                  className="atlas-control w-full pl-9 pr-3 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={gpOnly}
                  aria-label="GP Exchange Only — filter Gold Saucer GP Exchange items"
                  onClick={() => {
                    setTroveCategory(gpOnly ? 'All' : 'GP Exchange');
                    setTroveLimit(PAGE_SIZE);
                    setForcedVisibleId(null);
                  }}
                  className={`atlas-touch inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold ${
                    gpOnly ? 'atlas-btn-active' : 'atlas-btn-ghost'
                  }`}
                >
                  <Coins className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span aria-hidden="true">
                    GP Exchange Only ({gpStats.remainingGp.toLocaleString()} / {TOTAL_GP_COST.toLocaleString()} GP)
                  </span>
                </button>

                <button
                  type="button"
                  aria-pressed={hideCompleted}
                  onClick={handleToggleHide}
                  className={`atlas-touch px-3 py-1.5 text-xs font-semibold ${
                    hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'
                  }`}
                >
                  Hide Completed
                </button>

                {(troveCategory !== 'All' || troveQuery.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setTroveCategory('All');
                      setTroveQuery('');
                      setTroveLimit(PAGE_SIZE);
                      setForcedVisibleId(null);
                    }}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <PillGroup
              ariaLabel="Treasure Trove categories"
              options={TROVE_CATEGORIES}
              active={troveCategory}
              onSelect={(category) => {
                setTroveCategory(category);
                setTroveLimit(PAGE_SIZE);
                setForcedVisibleId(null);
              }}
            />

            <p role="status" className="font-mono text-xs text-[var(--text-muted)]">
              Showing {pagedTrove.length} of {visibleTrove.length} matching items (88 total)
            </p>
          </section>

          {pagedTrove.length === 0 ? (
            <p className="atlas-callout-gold p-3 text-sm">
              No Treasure Trove items match your current filters.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {pagedTrove.map(({ entry: item, title }) => (
                <TroveCard
                  key={item.id}
                  item={item}
                  title={title}
                  checked={Boolean(state.checked[item.id])}
                  spoilerSafe={spoilerSafe}
                  toggleChecked={toggleChecked}
                />
              ))}
            </div>
          )}

          <LoadMoreBar
            visibleCount={pagedTrove.length}
            totalCount={visibleTrove.length}
            noun="Trove items"
            nextFocusId={visibleTrove[pagedTrove.length]?.entry.id}
            onLoadMore={() => setTroveLimit((prev) => prev + PAGE_SIZE)}
          />
        </div>
      )}

      {/* Piano and minigame thresholds */}
      {activeTab === 'minigames' && (
        <div id="trove-panel-minigames" role="tabpanel" aria-labelledby="trove-tab-minigames" className="space-y-5">
          <section className="space-y-3">
            <div className="atlas-card flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <h2 className="inline-flex items-center gap-2 font-atlas text-lg font-bold">
                  <PianoScoreIcon className="h-5 w-5 text-[var(--accent-emerald-strong)]" />
                  <span>Piano Performance (8 Sheet Music Pieces)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Piano Virtuoso and Trove #56 require A-Rank on Sheets #1–#6 only; #7 and #8 are optional bonus charts.
                </p>
              </div>
              <div className="flex gap-1.5 font-mono text-xs">
                <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-bold">
                  Trophy Core: {pianoRequiredDone}/6
                </span>
                <span className="atlas-badge-emerald rounded-md px-2 py-0.5 font-bold">
                  All Sheets: {summary.pianoDone}/8
                </span>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {PIANO_SONGS.map((song) => (
                <PianoCard
                  key={song.id}
                  song={song}
                  checked={Boolean(state.checked[song.id])}
                  spoilerSafe={spoilerSafe}
                  toggleChecked={toggleChecked}
                />
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="atlas-card space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-atlas text-lg font-bold">
                  17 Regional &amp; Gold Saucer Minigame Thresholds
                </h2>
                <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-mono text-xs font-bold">
                  {matchingMinigames.length} / {MINIGAME_THRESHOLDS.length}
                </span>
              </div>

              <div className="atlas-callout-gold p-3 text-xs">
                <p className="font-atlas font-bold text-[var(--accent-gold-strong)]">
                  Chocobo Racing Exact Count: 20 Races Total (No Grade I Tier!)
                </p>
                <p className="mt-1 text-[var(--text-primary)]">
                  9 Grade III (Ch. 9: 3 Rookie, 4 Bronze, 2 Silver) + 10 Grade II (Ch. 12: 2 Silver,
                  4 Gold, 4 Master) + 1 Gold Cup (Ch. 12, 3-race series) = 20 wins for Hall of Famer.
                </p>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={minigameQuery}
                  onChange={(e) => setMinigameQuery(e.target.value)}
                  aria-label="Filter minigame thresholds"
                  placeholder="Search minigames by name, location, cutoff score, or Trove #…"
                  className="atlas-control w-full pl-9 pr-3 text-sm"
                />
              </div>
            </div>

            {matchingMinigames.length === 0 ? (
              <p className="atlas-callout-gold p-3 text-sm">No minigames match your search.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {matchingMinigames.map((mg) => (
                  <article key={mg.id} id={mg.id} tabIndex={-1} className="atlas-card space-y-2 p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-atlas text-sm font-bold">{mg.name}</h3>
                      <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-semibold">
                        {mg.location}
                      </span>
                    </div>
                    <p className="text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">Tiers:</strong>{' '}
                      <SpoilerText text={mg.tiers} spoilerSafe={spoilerSafe} />
                    </p>
                    <p className="font-semibold text-[var(--accent-emerald-strong)]">
                      100% Target: <SpoilerText text={mg.requiredFor100} spoilerSafe={spoilerSafe} />
                    </p>
                    <p className="font-mono text-[11px] font-bold text-[var(--accent-gold-strong)]">
                      Trove: <SpoilerText text={mg.troveItems} spoilerSafe={spoilerSafe} />
                    </p>
                    <p className="atlas-inset p-2.5 leading-relaxed">
                      <Sparkles
                        className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-gold-strong)]"
                        aria-hidden="true"
                      />
                      <SpoilerText text={mg.tip} spoilerSafe={spoilerSafe} allowReveal />
                    </p>
                    {mg.strategyGuide && (
                      <StrategyGuideDrawer guide={mg.strategyGuide} spoilerSafe={spoilerSafe} />
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {activeTab === 'cards' && (
        <div id="trove-panel-cards" role="tabpanel" aria-labelledby="trove-tab-cards" tabIndex={-1} className="space-y-4">
          <section id="qb-summary" tabIndex={-1} className="atlas-card space-y-4 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-atlas text-lg font-bold">
                  <QueensBloodCardIcon className="h-5 w-5 text-[var(--accent-crimson-strong)]" />
                  <span>Queen’s Blood · {QUEENS_BLOOD_SUMMARY.totalOpponents} Opponents · Rank {QUEENS_BLOOD_SUMMARY.maxRank}</span>
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Max Rank: {QUEENS_BLOOD_SUMMARY.maxRankTitle} · Final Challenger:{' '}
                  <SpoilerRevealTitle
                    safeText={QUEENS_BLOOD_SUMMARY.spoilerSafeFinalChallenger}
                    realText={QUEENS_BLOOD_SUMMARY.finalChallengerName}
                    itemLabel="Final Queen's Blood Challenger"
                    spoilerSafe={spoilerSafe}
                    className="font-semibold text-[var(--text-primary)]"
                  />
                </p>
              </div>
              <p role="status" className="atlas-badge-crimson rounded-md px-2.5 py-0.5 font-mono text-xs font-bold">
                {summary.qbCardsDone} / {summary.qbCardsTotal} cards collected
              </p>
            </div>

            <p className="atlas-callout-emerald p-3 text-xs text-[var(--text-primary)]">
              <strong>No permanently missable cards:</strong>{' '}
              <SpoilerText text={QUEENS_BLOOD_SUMMARY.missablePolicy} spoilerSafe={spoilerSafe} />
            </p>

            <div role="region" aria-label="Queen's Blood rank milestones table" tabIndex={0} className="overflow-x-auto">
              <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                <caption className="sr-only">Queen&apos;s Blood Rank 1 through Rank 12 milestones</caption>
                <thead className="bg-[var(--bg-inset)] font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                  <tr>
                    <th scope="col" className="px-2.5 py-2">Rank</th>
                    <th scope="col" className="px-2.5 py-2">Title</th>
                    <th scope="col" className="px-2.5 py-2 text-right">Wins</th>
                    <th scope="col" className="px-2.5 py-2">Boss Opponent</th>
                    <th scope="col" className="px-2.5 py-2">Location</th>
                    <th scope="col" className="px-2.5 py-2">Reward Card</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {QUEENS_BLOOD_SUMMARY.rankMilestones.map((m) => (
                    <tr key={m.rank} id={`qb-rank-${m.rank}`} tabIndex={-1}>
                      <th scope="row" className="px-2.5 py-2 font-mono font-bold text-[var(--accent-crimson-strong)]">
                        Rank {m.rank}
                      </th>
                      <td className="px-2.5 py-2 font-semibold">{m.rankTitle}</td>
                      <td className="px-2.5 py-2 text-right font-mono">{m.winsRequired}</td>
                      <td className="px-2.5 py-2">
                        <SpoilerText safeText={m.spoilerSafeBoss} realText={m.bossOpponent ?? '—'} spoilerSafe={spoilerSafe} allowReveal />
                      </td>
                      <td className="px-2.5 py-2 text-[var(--text-secondary)]">
                        <SpoilerText text={m.bossLocation ?? '—'} spoilerSafe={spoilerSafe} />
                      </td>
                      <td className="px-2.5 py-2 font-mono text-[var(--accent-emerald-strong)]">
                        <SpoilerText text={m.rewardCard ?? '—'} spoilerSafe={spoilerSafe} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid gap-3 text-xs md:grid-cols-2">
              {([
                ['Costa del Sol Card Carnival', QUEENS_BLOOD_SUMMARY.cardCarnivalNote],
                ['Gold Saucer Challenges (Bronze Clears Survival)', QUEENS_BLOOD_SUMMARY.goldSaucerNote],
                ['Thorin’s Card Shop & Summon Legendaries', QUEENS_BLOOD_SUMMARY.thorinsShopNote],
                ['GP Exchange (7 Cards) & Late-Game Boosters', `${QUEENS_BLOOD_SUMMARY.gpExchangeNote} ${QUEENS_BLOOD_SUMMARY.boosterPacksNote}`],
              ] as const).map(([heading, note]) => (
                <div key={heading} className="atlas-inset space-y-1 p-3">
                  <h3 className="font-atlas text-sm font-bold text-[var(--accent-ocean-strong)]">{heading}</h3>
                  <p className="leading-relaxed text-[var(--text-secondary)]">
                    <SpoilerText text={note} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                </div>
              ))}
            </div>

            <StrategyGuideDrawer
              guide={QUEENS_BLOOD_SUMMARY.finalChallengerGuide}
              spoilerSafe={spoilerSafe}
              headingLevel="h3"
            />
          </section>

          <section aria-labelledby="qb-cards-heading" className="space-y-3">
            <div className="atlas-card space-y-3 p-4">
              <h2 id="qb-cards-heading" className="font-atlas text-lg font-bold">
                All {summary.qbCardsTotal} Queen’s Blood Cards
              </h2>
              <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <label className="grid gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Search Queen’s Blood cards</span>
                  <input type="search" value={cardFilters.query}
                    onChange={(event) => changeCardFilters({ query: event.target.value })}
                    placeholder="Card number, name, or where to find it"
                    className="atlas-control w-full px-3 text-sm font-normal" />
                </label>
                <label className="grid gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                  <span>Source Type</span>
                  <select value={cardFilters.sourceType}
                    onChange={(event) => changeCardFilters({ sourceType: event.target.value as CardSourceFilter })}
                    className="atlas-control w-full px-3 text-sm font-normal">
                    {CARD_SOURCE_TYPES.map((source) => <option key={source} value={source}>{source === 'All' ? 'All sources' : source}</option>)}
                  </select>
                </label>
              </div>
              <PillGroup
                ariaLabel="Filter Queen's Blood cards by rarity"
                options={CARD_RARITIES}
                active={cardFilters.rarity}
                onSelect={(rarity) => changeCardFilters({ rarity })}
                formatLabel={(rarity) => rarity === 'All' ? 'All' : `${rarity} (${rarity === 'Standard' ? QUEENS_BLOOD_SUMMARY.standardCards : QUEENS_BLOOD_SUMMARY.legendaryCards})`}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={hideCompleted}
                  onClick={() => { handleToggleHide(); setCardLimit(PAGE_SIZE); }}
                  className={`atlas-touch px-3 py-1.5 text-xs font-semibold ${hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                  Hide Collected
                </button>
                {(cardFilters.rarity !== 'All' || cardFilters.sourceType !== 'All' || cardFilters.query.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={() => changeCardFilters(DEFAULT_CARD_FILTERS)}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
                <p role="status" className="font-mono text-xs text-[var(--text-muted)]">
                  Showing {pagedCards.length} of {visibleCards.length} matching cards
                </p>
              </div>
            </div>

            {pagedCards.length === 0 ? (
              <p className="atlas-callout-gold p-3 text-sm">No cards match these filters. Try another search or show collected cards.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {pagedCards.map(({ entry: card, title }) => (
                  <QueensBloodCard key={card.id} card={card} title={title}
                    checked={Boolean(state.checked[card.id])} spoilerSafe={spoilerSafe} toggleChecked={toggleChecked} />
                ))}
              </div>
            )}
            <LoadMoreBar
              visibleCount={pagedCards.length}
              totalCount={visibleCards.length}
              noun="cards"
              nextFocusId={visibleCards[pagedCards.length]?.entry.id}
              onLoadMore={() => setCardLimit((previous) => previous + PAGE_SIZE)}
            />
          </section>
        </div>
      )}

      {/* PANEL 3: 112 Weapon Manuscripts + PROGRESSION_CAPS Banner */}
      {activeTab === 'manuscripts' && (
        <div id="trove-panel-manuscripts" role="tabpanel" aria-labelledby="trove-tab-manuscripts" className="space-y-4">
          <section className="atlas-card atlas-crest-rule space-y-3 p-4 sm:p-5">
            <h2 className="font-atlas text-lg font-bold">
              Progression Caps · Lv. {PROGRESSION_CAPS.maxCharacterLevel} ·{' '}
              {PROGRESSION_CAPS.maxSpPerCharacter} SP · Weapon Lv. {PROGRESSION_CAPS.maxWeaponLevel} ·
              Party Lv. {PROGRESSION_CAPS.maxPartyLevel} ({PROGRESSION_CAPS.maxPartyExp.toLocaleString()}{' '}
              EXP)
            </h2>

            <div className="grid gap-2.5 text-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="atlas-inset p-3">
                <p className="font-mono text-[11px] text-[var(--text-muted)]">Character Cap</p>
                <p className="font-mono text-lg font-medium tabular-nums text-[var(--accent-emerald-strong)]">
                  Lv. {PROGRESSION_CAPS.maxCharacterLevel}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {PROGRESSION_CAPS.maxCharacterExp.toLocaleString()} EXP
                </p>
              </div>
              <div className="atlas-inset p-3">
                <p className="font-mono text-[11px] text-[var(--text-muted)]">Max SP / Hero</p>
                <p className="font-mono text-lg font-medium tabular-nums text-[var(--accent-violet-strong)]">
                  {PROGRESSION_CAPS.maxSpPerCharacter} SP
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">16 Manuscripts × 10 SP</p>
              </div>
              <div className="atlas-inset p-3">
                <p className="font-mono text-[11px] text-[var(--text-muted)]">Weapon Level</p>
                <p className="font-mono text-lg font-medium tabular-nums text-[var(--accent-gold-strong)]">
                  Weapon Lv. {PROGRESSION_CAPS.maxWeaponLevel}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)]">Unlocked at 440 SP</p>
              </div>
              <div className="atlas-inset p-3">
                <p className="font-mono text-[11px] text-[var(--text-muted)]">Party Level</p>
                <p className="font-mono text-lg font-medium tabular-nums text-[var(--accent-ocean-strong)]">
                  Party Lv. {PROGRESSION_CAPS.maxPartyLevel}
                </p>
                <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                  {PROGRESSION_CAPS.maxPartyExp.toLocaleString()} EXP (exact 100% total)
                </p>
              </div>
            </div>

            <div className="atlas-callout-gold p-3 text-xs">
              <p className="font-semibold">{PROGRESSION_CAPS.spBreakdown}</p>
              <p className="mt-1 text-[var(--text-secondary)]">
                {PROGRESSION_CAPS.weaponLevelMythNote} Craftsmanship caps at Lv.{' '}
                {PROGRESSION_CAPS.maxCraftsmanshipLevel} (
                {PROGRESSION_CAPS.maxCraftsmanshipExp.toLocaleString()} EXP).
              </p>
            </div>

            <details className="atlas-inset p-3">
              <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-bold text-[var(--accent-violet-strong)] [&::-webkit-details-marker]:hidden">
                <span>Party Lv. 10 EXP Breakdown (3,125), Weapon Lv. 2–9 SP &amp; Hard Mode MP Rules</span>
                <span className="font-mono text-[11px] text-[var(--text-muted)]">Toggle</span>
              </summary>
              <div className="mt-3 grid gap-3 border-t border-[var(--border-subtle)] pt-3 text-xs lg:grid-cols-2">
                <div className="space-y-2">
                  <ul className="space-y-1.5">
                    {PROGRESSION_CAPS.partyExpBreakdown.map((row) => (
                      <li key={row.source} className="atlas-card p-2">
                        <div className="flex justify-between font-semibold">
                          <span>{row.source}</span>
                          <span className="font-mono text-[var(--accent-ocean-strong)]">
                            {row.exp.toLocaleString()} EXP
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{row.detail}</p>
                      </li>
                    ))}
                  </ul>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    Weapon Lv. SP:{' '}
                    {PROGRESSION_CAPS.weaponLevelMilestones
                      .map((m) => `Lv.${m.level}=${m.cumulativeSp}`)
                      .join(' · ')}
                  </p>
                </div>
                <ul className="list-disc space-y-1.5 pl-4 text-[var(--text-secondary)]">
                  {PROGRESSION_CAPS.hardModeRules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </div>
            </details>
          </section>

          <section className="atlas-card space-y-3 p-4">
            <h2 className="font-atlas text-lg font-bold">112 Weapon Manuscripts</h2>
            <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={msQuery}
                  onChange={(e) => {
                    setMsQuery(e.target.value);
                    setMsLimit(PAGE_SIZE);
                    setForcedVisibleId(null);
                  }}
                  aria-label="Search Weapon Manuscripts"
                  placeholder="Search 112 manuscripts by hero, volume, boss, quest, or chapter…"
                  className="atlas-control w-full pl-9 pr-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={hideCompleted}
                  onClick={handleToggleHide}
                  className={`atlas-touch px-3 py-1.5 text-xs font-semibold ${
                    hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'
                  }`}
                >
                  Hide Completed
                </button>
                {(msCharacter !== 'All' || msDifficulty !== 'All' || msQuery.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMsCharacter('All');
                      setMsDifficulty('All');
                      setMsQuery('');
                      setMsLimit(PAGE_SIZE);
                      setForcedVisibleId(null);
                    }}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <PillGroup
              ariaLabel="Filter manuscripts by character"
              options={MANUSCRIPT_CHARACTERS}
              active={msCharacter}
              onSelect={(char) => {
                setMsCharacter(char);
                setMsLimit(PAGE_SIZE);
                setForcedVisibleId(null);
              }}
              formatLabel={(char) => (char === 'All' ? 'All Characters' : char)}
            />

            <PillGroup
              ariaLabel="Filter manuscripts by difficulty"
              options={MANUSCRIPT_DIFFICULTIES}
              active={msDifficulty}
              onSelect={(diff) => {
                setMsDifficulty(diff);
                setMsLimit(PAGE_SIZE);
                setForcedVisibleId(null);
              }}
              formatLabel={(diff) =>
                diff === 'All'
                  ? `All (${WEAPON_MANUSCRIPTS.length})`
                  : diff === 'Any'
                    ? `Any (${ANY_MS_COUNT})`
                    : `Hard Only (${HARD_MS_COUNT})`
              }
            />

            <p role="status" className="font-mono text-xs text-[var(--text-muted)]">
              Showing {pagedMs.length} of {visibleMs.length} matching manuscripts (112 total)
            </p>
          </section>

          {pagedMs.length === 0 ? (
            <p className="atlas-callout-gold p-3 text-sm">
              No manuscripts match your current filters.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {pagedMs.map((ms) => (
                <ManuscriptCard
                  key={ms.id}
                  ms={ms}
                  checked={Boolean(state.checked[ms.id])}
                  spoilerSafe={spoilerSafe}
                  toggleChecked={toggleChecked}
                />
              ))}
            </div>
          )}

          <LoadMoreBar
            visibleCount={pagedMs.length}
            totalCount={visibleMs.length}
            noun="manuscripts"
            nextFocusId={visibleMs[pagedMs.length]?.id}
            onLoadMore={() => setMsLimit((prev) => prev + PAGE_SIZE)}
          />
        </div>
      )}

      {/* Combat simulators and arenas */}
      {activeTab === 'vr' && (
        <div id="trove-panel-vr" role="tabpanel" aria-labelledby="trove-tab-vr" className="space-y-4">
          <section className="atlas-card space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="inline-flex items-center gap-2 font-atlas text-lg font-bold">
                  <ChadleyVrSimIcon className="h-5 w-5 text-[var(--accent-crimson-strong)]" />
                  <span>Combat Sim &amp; Arenas ({COMBAT_BOUTS.length} Bouts)</span>
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Chadley: 41 Normal + 6 Brutal + 9 Legendary · Shinra Manor: 8 trials · Musclehead Colosseum: 33 bouts · Beast Battleground: 11 bouts.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono text-xs">
                <span className="atlas-badge-crimson rounded-md px-2 py-0.5 font-bold">
                  Chadley VR {summary.vrDone}/{summary.vrTotal}
                </span>
                <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-bold">
                  Shinra Manor VR {summary.shinraSimDone}/{summary.shinraSimTotal}
                </span>
                <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-bold">
                  Musclehead Colosseum {summary.colosseumDone}/{summary.colosseumTotal}
                </span>
                <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-bold">
                  Beast Battleground {summary.beastBgDone}/{summary.beastBgTotal}
                </span>
              </div>
            </div>

            <div className="atlas-callout-crimson flex items-start gap-2 p-3 text-xs">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
                aria-hidden="true"
              />
              <p>
                Clearing all 56 Chadley VR bouts unlocks <strong>Virtually Renowned</strong> and
                Trove #54–#55 (Brutal #6 awards Götterdämmerung). Clearing all 8 Shinra Manor bouts
                unlocks Trove #52–#53 and Aerith’s Plumose Rod.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={vrQuery}
                  onChange={(e) => {
                    setVrQuery(e.target.value);
                    setVrLimit(PAGE_SIZE);
                    setForcedVisibleId(null);
                  }}
                  aria-label="Search simulator and arena bouts"
                  placeholder="Search bouts by name, enemy, reward, or unlock requirement…"
                  className="atlas-control w-full pl-9 pr-3 text-sm"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  aria-pressed={hideCompleted}
                  onClick={handleToggleHide}
                  className={`atlas-touch px-3 py-1.5 text-xs font-semibold ${
                    hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'
                  }`}
                >
                  Hide Completed
                </button>
                {(vrVenue !== 'All' || vrTier !== 'All' || vrQuery.trim().length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setVrVenue('All');
                      setVrTier('All');
                      setVrQuery('');
                      setVrLimit(PAGE_SIZE);
                      setForcedVisibleId(null);
                    }}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>

            <PillGroup
              ariaLabel="Filter bouts by venue"
              options={BOUT_VENUES}
              active={vrVenue}
              onSelect={(venue) => {
                setVrVenue(venue);
                setVrTier('All');
                setVrLimit(PAGE_SIZE);
                setForcedVisibleId(null);
              }}
              formatLabel={(venue) => `${BOUT_VENUE_LABELS[venue]} (${BOUT_VENUE_COUNTS[venue]})`}
            />

            <div className="flex flex-wrap items-end gap-3">
              <label className="grid gap-1 text-xs font-semibold text-[var(--text-secondary)]">
                <span>Bout tier</span>
                <select value={vrTier} onChange={(event) => {
                  setVrTier(event.target.value);
                  setVrLimit(PAGE_SIZE);
                  setForcedVisibleId(null);
                }} className="atlas-control px-3 text-sm font-normal">
                  {BOUT_TIERS_BY_VENUE[vrVenue].map((tier) => (
                    <option key={tier} value={tier}>{tier === 'All' ? 'All tiers' : cleanSpoilerText(tier, spoilerSafe)}</option>
                  ))}
                </select>
              </label>
              <p role="status" className="pb-1 font-mono text-xs text-[var(--text-muted)]">
                Showing {pagedVr.length} of {visibleVr.length} matching bouts
              </p>
            </div>
          </section>

          {pagedVr.length === 0 ? (
            <p className="atlas-callout-gold p-3 text-sm">
              No simulator or arena bouts match your current filters.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {pagedVr.map(({ entry: bout, title }) => (
                <CombatBoutCard
                  key={bout.id}
                  bout={bout}
                  title={title}
                  checked={Boolean(state.checked[bout.id])}
                  spoilerSafe={spoilerSafe}
                  toggleChecked={toggleChecked}
                />
              ))}
            </div>
          )}

          <LoadMoreBar
            visibleCount={pagedVr.length}
            totalCount={visibleVr.length}
            noun="bouts"
            nextFocusId={visibleVr[pagedVr.length]?.entry.id}
            onLoadMore={() => setVrLimit((prev) => prev + PAGE_SIZE)}
          />
        </div>
      )}

      {/* PANEL 5: 19-Row In-Game Play Log Master Matrix (tabIndex={0} informational panel) */}
      {activeTab === 'playlog' && (
        <div
          id="trove-panel-playlog"
          role="tabpanel"
          aria-labelledby="trove-tab-playlog"
          tabIndex={0}
          className="space-y-4"
        >
          <section className="atlas-card flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
            <div>
              <h2 className="inline-flex items-center gap-2 font-atlas text-lg font-bold">
                <PlayLogTrophyIcon className="h-5 w-5 text-[var(--accent-emerald-strong)]" />
                <span>19-Row In-Game Play Log Master Matrix</span>
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Unlocks after clearing Chapter 14 (Pause → System → Play Log). Compare exact 100%
                Exploration (10) and Combat (9) counters for Platinum vs. True 100% Play Log.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              <span className="atlas-badge-emerald rounded-md px-2 py-0.5 font-bold">
                Required: {PLAY_LOG_REQUIRED}
              </span>
              <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-bold">
                Partial: {PLAY_LOG_PARTIAL}
              </span>
              <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-bold">
                Play Log Only: {PLAY_LOG_ONLY}
              </span>
            </div>
          </section>

          {PLAY_LOG_SECTIONS.map((section) => (
            <section key={section.id} className="atlas-card space-y-3 p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 id={section.id} className={`font-atlas text-base font-bold ${section.accent}`}>
                  {section.title} ({section.rows.length} Rows)
                </h3>
                <span className={`${section.badgeClass} rounded-md px-2 py-0.5 font-mono text-xs font-bold`}>
                  Rows {section.offset}–{section.offset + section.rows.length - 1}
                </span>
              </div>
              <div role="region" aria-labelledby={section.id} tabIndex={0} className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <caption className="sr-only">
                    In-Game Play Log {section.title}: 100% targets and Platinum requirements
                  </caption>
                  <thead className="bg-[var(--bg-inset)] font-mono text-[11px] uppercase text-[var(--text-secondary)]">
                    <tr>
                      <th scope="col" className="px-2.5 py-2">#</th>
                      <th scope="col" className="px-2.5 py-2">Play Log Counter</th>
                      <th scope="col" className="px-2.5 py-2">Your Tracker</th>
                      <th scope="col" className="px-2.5 py-2">100% Target</th>
                      <th scope="col" className="px-2.5 py-2">Platinum</th>
                      <th scope="col" className="px-2.5 py-2">Platinum vs. True 100% Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {section.rows.map((row, idx) => (
                      <tr key={row.id} id={row.id} tabIndex={-1}>
                        <td className="px-2.5 py-2 font-mono text-[var(--text-muted)]">
                          {String(section.offset + idx).padStart(2, '0')}
                        </td>
                        <th scope="row" className="px-2.5 py-2 font-semibold">{row.label}</th>
                        <td className="whitespace-nowrap px-2.5 py-2 font-mono font-semibold text-[var(--text-primary)]">
                          {(() => {
                            switch (row.id) {
                              case 'pl-01': return `${summary.troveDone} / ${summary.troveTotal}`;
                              case 'pl-03': return `${summary.datesDone} / ${summary.datesTotal}`;
                              case 'pl-04': return `${summary.jobsDone} / ${summary.jobsTotal}`;
                              case 'pl-05': return `${summary.perfectJobsDone} / ${summary.jobsTotal}`;
                              case 'pl-06': return `${summary.worldIntelDone} / ${summary.worldIntelTotal}`;
                              case 'pl-08': return `${summary.chocoboStopsDone} / 48`;
                              case 'pl-09': return `${summary.cachesDone} / 49`;
                              case 'pl-10': return `${summary.qbCardsDone} / ${summary.qbCardsTotal}`;
                              case 'pl-11': return `${summary.hardChaptersDone} / 14`;
                              case 'pl-13': return `${summary.bestiaryDone} / ${summary.bestiaryTotal}`;
                              case 'pl-14': return `${summary.weaponsDone} / ${summary.weaponsTotal}`;
                              case 'pl-15': return `${summary.manuscriptsDone} / ${summary.manuscriptsTotal}`;
                              case 'pl-16': return `${summary.vrDone} / ${summary.vrTotal}`;
                              case 'pl-17': return `${summary.shinraSimDone} / ${summary.shinraSimTotal}`;
                              case 'pl-18': return `${summary.beastBgDone} / ${summary.beastBgTotal}`;
                              case 'pl-19': return `${summary.colosseumDone} / ${summary.colosseumTotal}`;
                              default: return 'In-game only';
                            }
                          })()}
                        </td>
                        <td className={`whitespace-nowrap px-2.5 py-2 font-mono font-bold ${section.accent}`}>
                          {row.target}
                        </td>
                        <td className="whitespace-nowrap px-2.5 py-2">
                          <span
                            className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                              row.platinumRequirement === 'Required'
                                ? 'atlas-badge-emerald'
                                : row.platinumRequirement === 'Partial'
                                  ? 'atlas-badge-gold'
                                  : 'atlas-badge-violet'
                            }`}
                          >
                            {row.platinumRequirement}
                          </span>
                        </td>
                        <td className="px-2.5 py-2 leading-relaxed text-[var(--text-secondary)]">
                          <SpoilerText text={row.notes} spoilerSafe={spoilerSafe} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Persistent Scratchpad */}
      <ScratchpadBox
        key={noteKey}
        noteKey={noteKey}
        label={
          activeTab === 'vr'
            ? 'Combat Sim & Arena Loadout Notes'
            : activeTab === 'cards'
              ? 'Queen’s Blood Notes'
              : activeTab === 'minigames'
                ? 'Piano & Minigame Notes'
                : 'Treasure Trove & Manuscripts Notes'
        }
        placeholder={
          activeTab === 'vr'
            ? 'Record Materia setups for simulators and arena bouts…'
            : activeTab === 'cards'
              ? 'Record deck builds, card sources, and opponents you still need to face…'
              : activeTab === 'minigames'
                ? 'Track Piano A-Rank runs and regional minigame scores…'
                : 'Track remaining GP Exchange figurines, Treasure Trove milestones, and Hard Mode Manuscripts…'
        }
      />
    </div>
  );
}
