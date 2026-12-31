import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Flame,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import { ACCESSORIES, ARMOR, MATERIA, SHOPS, WEAPONS } from '../../data/arsenalTransmuterShops';
import { WEAPON_DETAILS } from '../../data/weaponDetails';
import { CHAPTER_META } from '../../data/chapterMeta';
import { ENEMY_INTEL_BESTIARY } from '../../data/enemyIntelBestiary';
import { EXPLORATION_SITES, type ExplorationSite } from '../../data/explorationSites';
import {
  ALL_HARD_CHAPTER_IDS,
  getPerfectJobId,
  getPlaystyleProgressSummary,
  STORY_MODE_STEP_IDS,
} from '../../data/progressIds';
import { getProgressLabel } from '../../data/progressLabels';
import { STORY_WALKTHROUGH } from '../../data/storyWalkthrough';
import { FF7RB_ACHIEVEMENTS } from '../../data/trophiesAndEditions';
import {
  ARENA_BOUTS,
  COMBAT_SIM_BOUTS,
  PIANO_SONGS,
  QUEENS_BLOOD_CARDS,
  TREASURE_TROVE_ITEMS,
  WEAPON_MANUSCRIPTS,
} from '../../data/troveMinigamesSim';
import {
  AFFINITY_PILLARS,
  CH12_DATE_COMPANIONS,
  CLASSIFIED_INTEL,
  DATE_AND_LOVELESS_RULES,
  EXCAVATIONS,
  MOOGLE_EMPORIUMS,
  ODD_JOBS,
  PROTORELICS,
  REGIONAL_INTEL_ITEMS,
} from '../../data/worldIntelAndJobs';
import { useCompanionMode } from '../../hooks/useCompanionMode';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { useWakeLock } from '../../hooks/useWakeLock';
import { evaluatePreCutoffGate } from '../../lib/companionStorage';
import { safeTitle } from '../../lib/spoiler';
import { ALL_SCOPES, parseRouteBookmark } from '../../lib/storage';
import {
  POSTGAME_START_ORDER,
  getEffectiveActiveScopes,
  getVisibleScopesForChapter,
  isStoryCleared,
  shouldShowPostgameDetails,
  toggleVisibleScope,
} from '../../lib/walkthroughVisibility';
import type { PlaystyleMode, WalkthroughStep } from '../../types/guide';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { BusterCrossedBladesIcon } from '../ui/GameIcons';
import { PlaystyleSelector, RecoveryStatusBadge } from '../ui/PlaystyleSelector';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope, SCOPE_OPTIONS } from '../ui/scopeUtils';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { ExplorationSiteList } from './ExplorationSiteList';
import {
  AchievementDossierBody,
  ArenaBoutDossierBody,
  BossQuickCardDeck,
  CombatSimDossierBody,
  DateCompanionDossierBody,
  EnemyIntelDossierBody,
  InlineShopUnlocksList,
  ManuscriptDossierBody,
  OddJobDossierBody,
  PianoDossierBody,
  PreCutoffGatePanel,
  ProtorelicDossierBody,
  QueensBloodCardDossierBody,
  RegionalIntelDossierBody,
  StrategyGuideDrawer,
  TreasureTroveDossierBody,
  WeaponDossierBody,
} from './entryBodies';

const HEADING_ID = 'walkthrough-chapter-heading';
const CHAPTER_TAB_PREFIX = 'walkthrough-chapter';
const CHAPTER_PANEL_ID = 'walkthrough-chapter-panel';
const CHAPTER_TABS = CHAPTER_META.map(({ chapter }) => String(chapter));
const SCOPE_LABELS = new Map(SCOPE_OPTIONS.map(({ id, shortLabel }) => [id, shortLabel]));

function indexById<T extends { id: string }>(entries: readonly T[]): ReadonlyMap<string, T> {
  const index = new Map<string, T>();
  for (const entry of entries) index.set(entry.id, entry);
  return index;
}

const STEP_BY_ID = indexById(STORY_WALKTHROUGH);
const STEPS_BY_CHAPTER = CHAPTER_META.map((): WalkthroughStep[] => []);
for (const step of STORY_WALKTHROUGH) STEPS_BY_CHAPTER[step.chapter - 1]!.push(step);

function InlineDossierDrawer({
  label,
  badgeClass,
  badge,
  forceOpenNonce,
  renderBody,
}: {
  label: string;
  badgeClass: string;
  badge?: string;
  forceOpenNonce?: number;
  renderBody: () => ReactNode;
}) {
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const [open, setOpen] = useState(Boolean(forceOpenNonce));
  useEffect(() => {
    if (!forceOpenNonce) return;
    if (detailsRef.current) detailsRef.current.open = true;
    setOpen(true);
  }, [forceOpenNonce]);
  return (
    <details ref={detailsRef} onToggle={(event) => setOpen(event.currentTarget.open)} className="atlas-inset group/dossier">
      <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 font-atlas text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span>{label}</span>
        <span className="flex shrink-0 items-center gap-2">
          {badge && <span className={`${badgeClass} rounded-md px-2 py-0.5 font-mono text-xs`}>{badge}</span>}
          <ChevronDown className="h-4 w-4 text-[var(--text-secondary)] group-open/dossier:rotate-180" aria-hidden="true" />
        </span>
      </summary>
      {open && <div className="border-t border-[var(--border-subtle)] p-3">{renderBody()}</div>}
    </details>
  );
}

function DossierFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-[var(--text-primary)]">{label}</dt>
      <dd className="mt-0.5 text-[var(--text-secondary)]">{children}</dd>
    </div>
  );
}

type DossierProgress = {
  checked: Record<string, true>;
  spoilerSafe: boolean;
  showPostgame: boolean;
  toggleChecked: (id: string) => void;
};

type LinkedIdList = Extract<keyof WalkthroughStep, `linked${string}Ids`>;

type DossierDefinition = {
  label: string;
  badgeClass: string;
  renderEntries: (ids: readonly string[], progress: DossierProgress) => ReactNode;
};

function defineDossier<T extends { id: string }>({
  label,
  badgeClass,
  action,
  entries,
  name,
  safeName,
  extraCheck,
  renderDetails,
}: {
  label: string;
  badgeClass: string;
  action: string;
  entries: ReadonlyMap<string, T>;
  name: (entry: T) => string;
  safeName?: (entry: T) => string | undefined;
  extraCheck?: { getId: (entryId: string) => string; label: string };
  renderDetails: (entry: T, spoilerSafe: boolean, showPostgame: boolean) => ReactNode;
}): DossierDefinition {
  const EntryRow = memo(function EntryRow({
    entry,
    checked,
    extraChecked,
    spoilerSafe,
    showPostgame,
    toggleChecked,
  }: {
    entry: T;
    checked: boolean;
    extraChecked: boolean;
    spoilerSafe: boolean;
    showPostgame: boolean;
    toggleChecked: (id: string) => void;
  }) {
    const handleToggle = useCallback(() => toggleChecked(entry.id), [entry.id, toggleChecked]);
    const realText = name(entry);
    const safeText = safeName?.(entry);
    const title = safeTitle(realText, safeText, spoilerSafe);
    return (
      <li className="atlas-card flex items-start gap-2 p-2.5">
        <AtlasCheckbox checked={checked} onChange={handleToggle} ariaLabel={`${action}: ${title}`} />
        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="font-atlas text-sm font-bold">
            <SpoilerRevealTitle safeText={safeText} realText={realText} spoilerSafe={spoilerSafe} />
          </h3>
          {renderDetails(entry, spoilerSafe, showPostgame)}
          {extraCheck && (
            <label className="flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold">
              <AtlasCheckbox
                checked={extraChecked}
                onChange={() => toggleChecked(extraCheck.getId(entry.id))}
                ariaLabel={`${extraCheck.label}: ${title}`}
              />
              {extraCheck.label}
            </label>
          )}
        </div>
      </li>
    );
  });

  return {
    label,
    badgeClass,
    renderEntries: (ids, { checked, spoilerSafe, showPostgame, toggleChecked }) => (
      <ul role="list" className="space-y-2">
        {ids.map((id) => {
          const entry = entries.get(id);
          if (!entry) return null;
          return (
            <EntryRow
              key={id}
              entry={entry}
              checked={Boolean(checked[id])}
              extraChecked={Boolean(extraCheck && checked[extraCheck.getId(id)])}
              spoilerSafe={spoilerSafe}
              showPostgame={showPostgame}
              toggleChecked={toggleChecked}
            />
          );
        })}
      </ul>
    ),
  };
}

const SIM_BOUTS_BY_ID = indexById(COMBAT_SIM_BOUTS);
function defineSimDossier(label: string) {
  return defineDossier({
    label,
    badgeClass: 'atlas-badge-violet',
    action: 'Mark simulation cleared',
    entries: SIM_BOUTS_BY_ID,
    name: (bout) => bout.name,
    safeName: (bout) => bout.spoilerSafeName,
    renderDetails: (bout, spoilerSafe) => <CombatSimDossierBody bout={bout} spoilerSafe={spoilerSafe} />,
  });
}

const ARENA_BOUTS_BY_ID = indexById(ARENA_BOUTS);
const MANUSCRIPTS_BY_ID = indexById(WEAPON_MANUSCRIPTS);

function defineArenaDossier(label: string) {
  return defineDossier({
    label,
    badgeClass: 'atlas-badge-crimson',
    action: 'Mark arena bout cleared',
    entries: ARENA_BOUTS_BY_ID,
    name: (bout) => bout.name,
    safeName: (bout) => bout.spoilerSafeName,
    renderDetails: (bout, spoilerSafe) => <ArenaBoutDossierBody bout={bout} spoilerSafe={spoilerSafe} />,
  });
}

const DOSSIERS = {
  linkedBestiaryIds: defineDossier({
    label: 'Enemy Intel to Assess',
    badgeClass: 'atlas-badge-crimson',
    action: 'Mark enemy assessed',
    entries: indexById(ENEMY_INTEL_BESTIARY),
    name: (entry) => entry.name,
    safeName: (entry) => entry.spoilerSafeName,
    renderDetails: (entry, spoilerSafe, showPostgame) => (
      <EnemyIntelDossierBody entry={entry} spoilerSafe={spoilerSafe} showReplayNotes={showPostgame} />
    ),
  }),
  linkedJobIds: defineDossier({
    label: 'Odd Jobs',
    badgeClass: 'atlas-badge-ocean',
    action: 'Mark Odd Job complete',
    extraCheck: { getId: getPerfectJobId, label: 'Gold Star earned' },
    entries: indexById(ODD_JOBS),
    name: (job) => job.name,
    renderDetails: (job, spoilerSafe, showPostgame) => (
      <OddJobDossierBody job={job} spoilerSafe={spoilerSafe} showPostgameRewards={showPostgame} />
    ),
  }),
  linkedRegionalIntelIds: defineDossier({
    label: 'Regional World Intel',
    badgeClass: 'atlas-badge-ocean',
    action: 'Mark World Intel complete',
    entries: indexById(REGIONAL_INTEL_ITEMS),
    name: (entry) => entry.name,
    renderDetails: (entry, spoilerSafe) => <RegionalIntelDossierBody entry={entry} spoilerSafe={spoilerSafe} />,
  }),
  linkedProtoIds: defineDossier({
    label: 'Protorelics',
    badgeClass: 'atlas-badge-gold',
    action: 'Mark Protorelic complete',
    entries: indexById(PROTORELICS),
    name: (proto) => proto.name,
    safeName: (proto) => proto.spoilerSafeName,
    renderDetails: (proto, spoilerSafe, showPostgame) => (
      <ProtorelicDossierBody proto={proto} spoilerSafe={spoilerSafe} showReplayNotes={showPostgame} />
    ),
  }),
  linkedExcIds: defineDossier({
    label: 'Excavations & Transmuter Chips',
    badgeClass: 'atlas-badge-ocean',
    action: 'Mark Excavation complete',
    entries: indexById(EXCAVATIONS),
    name: (site) => site.name,
    renderDetails: (site) => (
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <DossierFact label="Region">{site.region}</DossierFact>
        <DossierFact label="Lifesprings Required">{site.lifespringRequirement}</DossierFact>
        <DossierFact label="Transmuter Chips">
          <ul role="list" className="flex flex-wrap gap-1.5">
            {site.chips.map((chip) => <li key={chip} className="atlas-badge-emerald rounded px-2 py-0.5">{chip}</li>)}
          </ul>
        </DossierFact>
      </dl>
    ),
  }),
  linkedMoogleIds: defineDossier({
    label: 'Moogle Emporiums',
    badgeClass: 'atlas-badge-emerald',
    action: 'Mark Moogle Emporium complete',
    entries: indexById(MOOGLE_EMPORIUMS),
    name: (moogle) => moogle.intelName,
    renderDetails: (moogle) => (
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <DossierFact label="Rank">{moogle.rank}</DossierFact>
        <DossierFact label="Location">{moogle.region} · {moogle.unlockChapter}</DossierFact>
        <DossierFact label="Key Stock">{moogle.keyStock}</DossierFact>
      </dl>
    ),
  }),
  linkedClassifiedIds: defineDossier({
    label: 'Classified Intel',
    badgeClass: 'atlas-badge-crimson',
    action: 'Mark Classified Intel defeated',
    entries: indexById(CLASSIFIED_INTEL),
    name: (intel) => intel.bossName,
    renderDetails: (intel, spoilerSafe, showPostgame) => (
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <DossierFact label="Unlock">{intel.unlockRequirement}</DossierFact>
        <DossierFact label={showPostgame ? 'Normal Drop' : 'Drop'}>{intel.normalDrop}</DossierFact>
        {showPostgame && (
          <DossierFact label="Hard Mode Manuscript">{intel.hardModeManuscript}</DossierFact>
        )}
        <DossierFact label="Tactics"><SpoilerText text={intel.tactics} spoilerSafe={spoilerSafe} allowReveal /></DossierFact>
      </dl>
    ),
  }),
  linkedDateIds: defineDossier({
    label: 'Chapter 12 Dates',
    badgeClass: 'atlas-badge-violet',
    action: 'Mark Chapter 12 date seen',
    entries: indexById(CH12_DATE_COMPANIONS),
    name: (date) => date.companion,
    safeName: (date) => date.spoilerSafeName,
    renderDetails: (date, spoilerSafe, showPostgame) => (
      <DateCompanionDossierBody date={date} spoilerSafe={spoilerSafe} showReplayNotes={showPostgame} />
    ),
  }),
  linkedTroveIds: defineDossier({
    label: "Johnny's Treasure Trove",
    badgeClass: 'atlas-badge-gold',
    action: 'Mark Treasure Trove item collected',
    entries: indexById(TREASURE_TROVE_ITEMS),
    name: (item) => item.name,
    safeName: (item) => item.spoilerSafeName,
    renderDetails: (item, spoilerSafe) => <TreasureTroveDossierBody item={item} spoilerSafe={spoilerSafe} />,
  }),
  linkedPianoIds: defineDossier({
    label: 'Piano Sheets',
    badgeClass: 'atlas-badge-emerald',
    action: 'Mark Piano Sheet completed',
    entries: indexById(PIANO_SONGS),
    name: (song) => song.title,
    safeName: (song) => song.spoilerSafeTitle ?? song.title,
    renderDetails: (song, spoilerSafe) => <PianoDossierBody song={song} spoilerSafe={spoilerSafe} />,
  }),
  linkedQbCardIds: defineDossier({
    label: "Queen's Blood Cards",
    badgeClass: 'atlas-badge-crimson',
    action: "Mark Queen's Blood card collected",
    entries: indexById(QUEENS_BLOOD_CARDS),
    name: (card) => card.name,
    safeName: (card) => card.spoilerSafeName,
    renderDetails: (card, spoilerSafe) => <QueensBloodCardDossierBody card={card} spoilerSafe={spoilerSafe} />,
  }),
  linkedManuscriptIds: defineDossier({
    label: 'Weapon Manuscripts',
    badgeClass: 'atlas-badge-violet',
    action: 'Mark Manuscript collected',
    entries: MANUSCRIPTS_BY_ID,
    name: (ms) => ms.title,
    renderDetails: (ms, spoilerSafe) => <ManuscriptDossierBody ms={ms} spoilerSafe={spoilerSafe} />,
  }),
  linkedVrIds: defineSimDossier('Chadley Combat Simulator'),
  linkedShinraSimIds: defineSimDossier('Shinra Manor Combat Simulator'),
  linkedColosseumIds: defineArenaDossier('Musclehead Colosseum'),
  linkedBeastBgIds: defineArenaDossier('Beast Battleground'),
  linkedWeaponIds: defineDossier({
    label: 'Weapons',
    badgeClass: 'atlas-badge-violet',
    action: 'Mark weapon acquired',
    entries: indexById(WEAPONS),
    name: (weapon) => weapon.name,
    renderDetails: (weapon, spoilerSafe, showPostgame) => (
      <WeaponDossierBody
        weapon={weapon}
        details={WEAPON_DETAILS[weapon.id]!}
        spoilerSafe={spoilerSafe}
        showReplayNotes={showPostgame}
      />
    ),
  }),
  linkedAchievementIds: defineDossier({
    label: 'Trophies & Achievements',
    badgeClass: 'atlas-badge-gold',
    action: 'Mark achievement earned',
    entries: indexById(FF7RB_ACHIEVEMENTS),
    name: (achievement) => achievement.name,
    safeName: (achievement) => achievement.spoilerSafeName,
    renderDetails: (ach, spoilerSafe) => <AchievementDossierBody ach={ach} spoilerSafe={spoilerSafe} />,
  }),
} satisfies Record<LinkedIdList, DossierDefinition>;
const DOSSIER_KEYS = Object.keys(DOSSIERS) as LinkedIdList[];
const MATERIA_BY_ID = indexById(MATERIA);
const ARMOR_BY_ID = indexById(ARMOR);
const ACCESSORY_BY_ID = indexById(ACCESSORIES);
const SHOPS_BY_ID = indexById(SHOPS);

const STORY_MODE_STEP_SET = new Set(STORY_MODE_STEP_IDS);

const FIRST_RUN_MANUSCRIPTS_BY_STEP = new Map<string, readonly string[]>();
for (const { id, linkedManuscriptIds } of STORY_WALKTHROUGH) {
  if (linkedManuscriptIds) {
    FIRST_RUN_MANUSCRIPTS_BY_STEP.set(id, linkedManuscriptIds.filter((msId) => (
      MANUSCRIPTS_BY_ID.get(msId)?.difficulty !== 'Hard Only'
    )));
  }
}

function getVisibleLinkedIds(step: WalkthroughStep, field: LinkedIdList, showPostgame: boolean): readonly string[] | undefined {
  return field === 'linkedManuscriptIds' && !showPostgame
    ? FIRST_RUN_MANUSCRIPTS_BY_STEP.get(step.id)
    : step[field];
}

function isStepInPlaystyle(step: WalkthroughStep, playstyle: PlaystyleMode): boolean {
  if (playstyle !== 'story') return true;
  return STORY_MODE_STEP_SET.has(step.id);
}

const ReferencePickupsList = memo(function ReferencePickupsList({
  materiaIds,
  armorIds,
  accessoryIds,
  spoilerSafe,
  flashback,
  showPostgame,
}: {
  materiaIds?: readonly string[];
  armorIds?: readonly string[];
  accessoryIds?: readonly string[];
  spoilerSafe: boolean;
  flashback: boolean;
  showPostgame: boolean;
}) {
  return (
    <ul className="space-y-2 text-xs">
      {materiaIds?.map((id) => {
        const entry = MATERIA_BY_ID.get(id);
        if (!entry) return null;
        return (
          <li key={id} className="atlas-card space-y-1 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-atlas text-sm font-bold"><SpoilerText text={entry.name} spoilerSafe={spoilerSafe} /></span>
              <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono">{entry.color} · {flashback ? 'Flashback only' : entry.copyLimit}</span>
            </div>
            <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Effect: </strong><SpoilerText text={entry.effect} spoilerSafe={spoilerSafe} allowReveal /></p>
            {!flashback && (
              <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Sources: </strong><SpoilerText text={entry.acquisition} spoilerSafe={spoilerSafe} allowReveal /></p>
            )}
            {showPostgame && entry.replayNotes && (
              <p className="text-[var(--text-secondary)]"><SpoilerText text={entry.replayNotes} spoilerSafe={spoilerSafe} allowReveal /></p>
            )}
          </li>
        );
      })}
      {armorIds?.map((id) => {
        const entry = ARMOR_BY_ID.get(id);
        if (!entry) return null;
        return (
          <li key={id} className="atlas-card space-y-1 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-atlas text-sm font-bold"><SpoilerText text={entry.name} spoilerSafe={spoilerSafe} /></span>
              <span className="atlas-badge-ocean rounded px-2 py-0.5 font-mono">Armor · {entry.tier}</span>
            </div>
            <p className="font-mono font-semibold text-[var(--accent-emerald-strong)]">{entry.statsSummary}</p>
            <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Location: </strong><SpoilerText text={entry.acquisition} spoilerSafe={spoilerSafe} allowReveal /></p>
          </li>
        );
      })}
      {accessoryIds?.map((id) => {
        const entry = ACCESSORY_BY_ID.get(id);
        if (!entry) return null;
        return (
          <li key={id} className="atlas-card space-y-1 p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-atlas text-sm font-bold"><SpoilerText text={entry.name} spoilerSafe={spoilerSafe} /></span>
              <span className="atlas-badge-gold rounded px-2 py-0.5 font-mono">Accessory · {entry.category}</span>
            </div>
            <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Effect: </strong><SpoilerText text={entry.effect} spoilerSafe={spoilerSafe} allowReveal /></p>
            <p className="text-[var(--text-secondary)]"><strong className="text-[var(--text-primary)]">Location: </strong><SpoilerText text={entry.acquisition} spoilerSafe={spoilerSafe} allowReveal /></p>
            {showPostgame && entry.replayNotes && (
              <p className="text-[var(--text-secondary)]"><SpoilerText text={entry.replayNotes} spoilerSafe={spoilerSafe} allowReveal /></p>
            )}
          </li>
        );
      })}
    </ul>
  );
});
const SITES_BY_STEP = new Map<string, ExplorationSite[]>();
for (const site of EXPLORATION_SITES) {
  const group = SITES_BY_STEP.get(site.stepId);
  if (group) group.push(site);
  else SITES_BY_STEP.set(site.stepId, [site]);
}

function buildStepRelevantIds(step: WalkthroughStep, showPostgame: boolean): readonly string[] {
  const ids: string[] = [step.id];
  for (const site of SITES_BY_STEP.get(step.id) ?? []) ids.push(site.id);
  for (const jobId of step.linkedJobIds ?? []) ids.push(getPerfectJobId(jobId));
  if (step.id === 'step-31') ids.push(...ALL_HARD_CHAPTER_IDS);
  for (const gateId of step.preCutoffGate?.trackedCheckIds ?? []) ids.push(gateId);
  for (const bossCard of step.bossQuickCards ?? []) ids.push(bossCard.bestiaryId);
  for (const field of DOSSIER_KEYS) {
    const linked = getVisibleLinkedIds(step, field, showPostgame);
    if (linked) ids.push(...linked);
  }
  return Array.from(new Set(ids));
}

const STEP_RELEVANT_IDS = new Map<WalkthroughStep, { firstRun: readonly string[]; postgame: readonly string[] }>();
for (const step of STORY_WALKTHROUGH) {
  const postgame = buildStepRelevantIds(step, true);
  const firstRun = step.order >= POSTGAME_START_ORDER || !step.linkedManuscriptIds
    ? postgame
    : buildStepRelevantIds(step, false);
  STEP_RELEVANT_IDS.set(step, { firstRun, postgame });
}

const AffinityQuickReference = memo(function AffinityQuickReference({
  beachwear,
  spoilerSafe,
}: {
  beachwear: boolean;
  spoilerSafe: boolean;
}) {
  const { overview, chapter8Date, chapter12Date } = DATE_AND_LOVELESS_RULES;
  return (
    <div className="space-y-3 text-sm">
      <p className={`${beachwear ? 'atlas-callout-gold' : 'atlas-callout-crimson'} p-3 font-semibold`}>
        {beachwear
          ? 'Match Cloud’s beachwear to both Tifa and Aerith at once. After the beach fight, follow Yuffie’s dialogue choices below.'
          : 'Speak to Tifa, Barret, Red XIII, and Yuffie in any order before Aerith. Speaking to Aerith ends the River of Lights scene.'}
      </p>
      <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {AFFINITY_PILLARS.map((pillar) => (
          <DossierFact key={pillar.id} label={pillar.companion}>
            <SpoilerText
              text={beachwear ? pillar.ch6BeachwearMatch : pillar.dialogueWarning}
              spoilerSafe={spoilerSafe}
            />
          </DossierFact>
        ))}
      </dl>
      <dl className="atlas-inset grid gap-x-4 gap-y-2 p-3 text-xs sm:grid-cols-2">
        {beachwear && (
          <DossierFact label="Chapter 8 Gold Saucer Date">
            <SpoilerText text={`${chapter8Date.trigger} ${chapter8Date.eligiblePartners} ${chapter8Date.soloFallback}`} spoilerSafe={spoilerSafe} />
          </DossierFact>
        )}
        <DossierFact label="Chapter 12 Date Lock-In">
          <SpoilerText
            text={`${chapter12Date.lockInPoint} ${chapter12Date.eligiblePartners} ${chapter12Date.intimateThreshold} ${chapter12Date.lowAffinityFallback}`}
            spoilerSafe={spoilerSafe}
          />
        </DossierFact>
      </dl>
      <p className="atlas-callout-violet p-3"><SpoilerText text={overview} spoilerSafe={spoilerSafe} /></p>
    </div>
  );
});

interface StepCardProps {
  step: WalkthroughStep;
  checked: Record<string, true>;
  gatePickups: Record<string, true>;
  bookmarked: boolean;
  spoilerSafe: boolean;
  storyCleared: boolean;
  hardDrawerOpenNonce: number;
  toggleChecked: (id: string) => void;
  toggleGatePickup: (id: string) => void;
  onToggleBookmark: (chapter: number, stepId: string, bookmarked: boolean) => void;
}

function areStepCardPropsEqual(prev: StepCardProps, next: StepCardProps): boolean {
  if (
    prev.step !== next.step ||
    prev.bookmarked !== next.bookmarked ||
    prev.spoilerSafe !== next.spoilerSafe ||
    prev.storyCleared !== next.storyCleared ||
    prev.hardDrawerOpenNonce !== next.hardDrawerOpenNonce ||
    prev.toggleChecked !== next.toggleChecked ||
    prev.toggleGatePickup !== next.toggleGatePickup ||
    prev.onToggleBookmark !== next.onToggleBookmark
  ) {
    return false;
  }
  if (prev.gatePickups !== next.gatePickups) {
    for (const pickup of next.step.preCutoffGate?.routePickups ?? []) {
      if (Boolean(prev.gatePickups[pickup.id]) !== Boolean(next.gatePickups[pickup.id])) {
        return false;
      }
    }
  }
  if (prev.checked === next.checked) return true;
  const sets = STEP_RELEVANT_IDS.get(next.step)!;
  const relevantIds = next.storyCleared ? sets.postgame : sets.firstRun;
  for (let i = 0; i < relevantIds.length; i += 1) {
    const id = relevantIds[i]!;
    if (Boolean(prev.checked[id]) !== Boolean(next.checked[id])) return false;
  }
  return true;
}

const StepCard = memo(function StepCard({
  step,
  checked,
  gatePickups,
  bookmarked,
  spoilerSafe,
  storyCleared,
  hardDrawerOpenNonce,
  toggleChecked,
  toggleGatePickup,
  onToggleBookmark,
}: StepCardProps) {
  const showPostgame = shouldShowPostgameDetails(step.order, storyCleared);
  const visibleScopes = showPostgame
    ? step.scopes
    : step.scopes.filter((scope) => scope !== 'hard-mode');
  const handleStepToggle = useCallback(() => toggleChecked(step.id), [step.id, toggleChecked]);
  const handleBookmark = useCallback(
    () => onToggleBookmark(step.chapter, step.id, bookmarked),
    [step.chapter, step.id, bookmarked, onToggleBookmark],
  );
  const progress = useMemo<DossierProgress>(
    () => ({ checked, spoilerSafe, showPostgame, toggleChecked }),
    [checked, spoilerSafe, showPostgame, toggleChecked],
  );
  const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
  const showAffinity = step.id === 'step-10' || step.id === 'step-19';
  const sites = SITES_BY_STEP.get(step.id);
  const pickupCount = (step.refMateriaIds?.length ?? 0) + (step.refArmorIds?.length ?? 0) + (step.refAccessoryIds?.length ?? 0);
  return (
    <article id={step.id} tabIndex={-1} data-region={step.region} className="atlas-card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <AtlasCheckbox
            checked={Boolean(checked[step.id])}
            onChange={handleStepToggle}
            ariaLabel={`Mark Step ${step.order} complete: ${title}`}
          />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono font-medium">Step {step.order}</span>
              <span className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">{step.region}</span>
              {step.recoveryStatus && <RecoveryStatusBadge status={step.recoveryStatus} />}
              {visibleScopes.map((scope) => (
                <span key={scope} className="atlas-badge-muted rounded px-2 py-0.5">{SCOPE_LABELS.get(scope)}</span>
              ))}
            </div>
            <h2 className="font-atlas text-lg font-bold leading-snug">
              <SpoilerRevealTitle
                safeText={step.spoilerSafeTitle}
                realText={step.title}
                itemLabel={`Step ${step.order}`}
                spoilerSafe={spoilerSafe}
              />
            </h2>
          </div>
        </div>
        <button
          type="button"
          aria-pressed={bookmarked}
          aria-label={`Bookmark Step ${step.order}: ${title}`}
          onClick={handleBookmark}
          className={`atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${bookmarked ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}
        >
          <Bookmark className={bookmarked ? 'h-4 w-4 fill-current' : 'h-4 w-4'} aria-hidden="true" />
          <span aria-hidden="true">{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
        </button>
      </div>
      {step.warningBanner && (
        <div className="atlas-callout-crimson space-y-1.5 p-3 text-sm font-semibold">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]" aria-hidden="true" />
            <p><SpoilerText text={step.warningBanner} spoilerSafe={spoilerSafe} allowReveal /></p>
          </div>
          {step.recoveryNote && (
            <p className="pl-6 text-xs font-normal text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">Recovery: </strong>
              <SpoilerText text={step.recoveryNote} spoilerSafe={spoilerSafe} allowReveal />
            </p>
          )}
        </div>
      )}
      {step.preCutoffGate && (
        <PreCutoffGatePanel
          gate={step.preCutoffGate}
          checked={checked}
          gatePickups={gatePickups}
          spoilerSafe={spoilerSafe}
          toggleChecked={toggleChecked}
          toggleGatePickup={toggleGatePickup}
          resolveLabel={getProgressLabel}
        />
      )}
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={step.summary} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      <div className="space-y-1.5">
        <h3 className="font-atlas text-sm font-bold text-[var(--accent-emerald-strong)]">What to do</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed marker:font-bold marker:text-[var(--accent-emerald-strong)]">
          {step.objectives.map((objective) => (
            <li key={objective}><SpoilerText text={objective} spoilerSafe={spoilerSafe} allowReveal /></li>
          ))}
        </ol>
      </div>
      {step.walkthroughGuide && (
        <StrategyGuideDrawer
          guide={step.walkthroughGuide}
          spoilerSafe={spoilerSafe}
          defaultOpen
          headingLevel="h3"
        />
      )}
      {step.bossQuickCards && step.bossQuickCards.length > 0 && (
        <BossQuickCardDeck
          cards={step.bossQuickCards}
          checked={checked}
          spoilerSafe={spoilerSafe}
          toggleChecked={toggleChecked}
        />
      )}
      {showPostgame && step.hardModeTip && (
        <div className="atlas-callout-gold flex items-start gap-2.5 p-3 text-sm">
          <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" aria-hidden="true" />
          <p><strong>Hard Mode Tip: </strong><SpoilerText text={step.hardModeTip} spoilerSafe={spoilerSafe} allowReveal /></p>
        </div>
      )}
      <div className="space-y-2">
        {sites && (
          <InlineDossierDrawer
            label="Chocobo Stops & Treasure Caches"
            badgeClass="atlas-badge-ocean"
            badge={`${sites.filter(({ id }) => checked[id]).length} / ${sites.length}`}
            renderBody={() => <ExplorationSiteList sites={sites} {...progress} />}
          />
        )}
        {step.id === 'step-31' && (
          <InlineDossierDrawer
            label="Hard Mode chapter clears"
            badgeClass="atlas-badge-crimson"
            badge={`${ALL_HARD_CHAPTER_IDS.filter((id) => checked[id]).length} / ${ALL_HARD_CHAPTER_IDS.length}`}
            forceOpenNonce={hardDrawerOpenNonce}
            renderBody={() => (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="list">
                {ALL_HARD_CHAPTER_IDS.map((id, index) => (
                  <li key={id} className="atlas-inset">
                    <label className="flex cursor-pointer items-center gap-2 pr-2 text-sm font-semibold">
                      <AtlasCheckbox id={id} checked={Boolean(checked[id])} onChange={() => toggleChecked(id)}
                        ariaLabel={`Chapter ${index + 1} cleared on Hard`} />
                      Chapter {index + 1}
                    </label>
                  </li>
                ))}
              </ul>
            )}
          />
        )}
        {showAffinity && (
          <InlineDossierDrawer
            label="Affinity & Gold Saucer Date Quick Reference"
            badgeClass="atlas-badge-violet"
            badge={step.chapter === 6 ? 'Ch. 6' : 'Ch. 10'}
            renderBody={() => <AffinityQuickReference beachwear={step.chapter === 6} spoilerSafe={spoilerSafe} />}
          />
        )}
        {DOSSIER_KEYS.map((field) => {
          const ids = getVisibleLinkedIds(step, field, showPostgame);
          if (!ids?.length) return null;
          const dossier = DOSSIERS[field];
          let done = 0;
          let goldDone = 0;
          for (const id of ids) {
            if (checked[id]) done++;
            if (field === 'linkedJobIds' && checked[getPerfectJobId(id)]) goldDone++;
          }
          const badge = field === 'linkedJobIds'
            ? `${done}/${ids.length} · ★${goldDone}/${ids.length}`
            : `${done} / ${ids.length}`;
          return (
            <InlineDossierDrawer
              key={field}
              label={dossier.label}
              badgeClass={dossier.badgeClass}
              badge={badge}
              renderBody={() => dossier.renderEntries(ids, progress)}
            />
          );
        })}
        {step.inlineShops && step.inlineShops.length > 0 && (
          <InlineDossierDrawer
            label="New Shop Stock & Recommended Buys"
            badgeClass="atlas-badge-gold"
            badge={`${step.inlineShops.length} ${step.inlineShops.length === 1 ? 'shop' : 'shops'}`}
            renderBody={() => (
              <InlineShopUnlocksList
                unlocks={step.inlineShops!}
                shopsById={SHOPS_BY_ID}
                spoilerSafe={spoilerSafe}
              />
            )}
          />
        )}
        {pickupCount > 0 && (
          <InlineDossierDrawer
            label="Materia, armor & accessories to pick up"
            badgeClass="atlas-badge-ocean"
            badge={String(pickupCount)}
            renderBody={() => (
              <ReferencePickupsList
                materiaIds={step.refMateriaIds}
                armorIds={step.refArmorIds}
                accessoryIds={step.refAccessoryIds}
                spoilerSafe={spoilerSafe}
                flashback={step.chapter === 1 && !showPostgame}
                showPostgame={showPostgame}
              />
            )}
          />
        )}
      </div>
    </article>
  );
}, areStepCardPropsEqual);

function ChapterPager({ chapter, onSelect }: { chapter: number; onSelect: (chapter: number) => void }) {
  const buttonClass = 'atlas-btn-ghost atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold disabled:opacity-60';
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <button type="button" disabled={chapter === 1} onClick={() => onSelect(chapter - 1)} className={buttonClass}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Previous Chapter
      </button>
      <button type="button" disabled={chapter === CHAPTER_META.length} onClick={() => onSelect(chapter + 1)} className={buttonClass}>
        Next Chapter <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function StoryWalkthroughView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, setActiveChapter, setRouteBookmark, setHideCompleted, toggleChecked, toggleScope, updatePreferences } = useGuideProgress();
  const {
    playstyle,
    focusMode,
    gatePickups,
    setPlaystyle,
    toggleFocusMode,
    toggleGatePickup,
    setCompanionTelemetry,
  } = useCompanionMode();
  const wakeLock = useWakeLock();
  const { checked, preferences } = state;
  const { spoilerSafe, activeChapter, platform, routeBookmark, hideCompleted, activeScopes } = preferences;
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const [focusStepId, setFocusStepId] = useState<string | null>(null);
  const [hardDrawerOpenNonce, setHardDrawerOpenNonce] = useState(0);
  const cancelManualFocus = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelManualFocus.current?.(), []);

  useEffect(() => {
    if (pendingNav?.view !== 'walkthrough') return;
    cancelManualFocus.current?.();
    cancelManualFocus.current = null;
    const isHardChapterAnchor = Boolean(pendingNav.anchorId?.startsWith('hard-ch-'));
    const target = isHardChapterAnchor
      ? STEP_BY_ID.get('step-31')
      : pendingNav.anchorId
        ? STEP_BY_ID.get(pendingNav.anchorId)
        : undefined;
    const chapter = target?.chapter ?? pendingNav.chapter;
    if (chapter !== undefined) setActiveChapter(chapter);
    setForcedVisibleId(target?.id ?? null);
    setFocusStepId(target?.id ?? null);
    if (isHardChapterAnchor) {
      setHardDrawerOpenNonce((n) => n + 1);
    }
    return scheduleAnchorFocus(pendingNav.anchorId ?? HEADING_ID, onConsumeNav, {
      fallbackId: isHardChapterAnchor ? 'step-31' : HEADING_ID,
    });
  }, [pendingNav, onConsumeNav, setActiveChapter]);

  const playstyleSummary = useMemo(
    () => getPlaystyleProgressSummary(checked, platform, playstyle),
    [checked, platform, playstyle],
  );
  const allPlaystyleSteps = useMemo(
    () => STORY_WALKTHROUGH.filter((step) => isStepInPlaystyle(step, playstyle)),
    [playstyle],
  );
  const meta = CHAPTER_META[activeChapter - 1]!;
  const rawChapterSteps = STEPS_BY_CHAPTER[activeChapter - 1]!;
  const chapterSteps = useMemo(
    () => rawChapterSteps.filter((step) => step.id === forcedVisibleId || isStepInPlaystyle(step, playstyle)),
    [rawChapterSteps, forcedVisibleId, playstyle],
  );
  const storyCleared = isStoryCleared(checked);
  const visibleScopeOptions = useMemo(
    () => getVisibleScopesForChapter(activeChapter, storyCleared),
    [activeChapter, storyCleared],
  );
  const parsedBookmark = parseRouteBookmark(routeBookmark);
  const bookmarkStep = parsedBookmark ? STEP_BY_ID.get(parsedBookmark.stepId) : undefined;
  const effectiveActiveScopes = useMemo(
    () => getEffectiveActiveScopes(activeChapter, storyCleared, activeScopes),
    [activeChapter, storyCleared, activeScopes],
  );
  const isScopeNarrowed = effectiveActiveScopes.length < visibleScopeOptions.length;
  const checkedForFilter = hideCompleted || isScopeNarrowed ? checked : null;
  const visibleSteps = useMemo(() => {
    if (!checkedForFilter) return chapterSteps;
    return chapterSteps.filter((step) => {
      if (step.id === forcedVisibleId || step.preCutoffGate || step.warningBanner) return true;
      if (!hideCompleted && matchesScope(step.scopes, effectiveActiveScopes)) return true;
      const sets = STEP_RELEVANT_IDS.get(step)!;
      const relevantIds = storyCleared ? sets.postgame : sets.firstRun;
      return relevantIds.some((id) => !checkedForFilter[id]);
    });
  }, [chapterSteps, forcedVisibleId, checkedForFilter, hideCompleted, effectiveActiveScopes, storyCleared]);
  const completedByChapter = useMemo(() => STEPS_BY_CHAPTER.map((steps) => {
    let done = 0;
    let total = 0;
    for (const step of steps) {
      if (!isStepInPlaystyle(step, playstyle)) continue;
      total += 1;
      if (checked[step.id]) done += 1;
    }
    return { done, total };
  }), [checked, playstyle]);

  // Resolve the active step for Focus / Side-by-Side Companion Mode
  const activeFocusedStep = useMemo(() => {
    if (focusStepId) {
      const explicit = STEP_BY_ID.get(focusStepId);
      if (
        explicit &&
        explicit.chapter === activeChapter &&
        (explicit.id === forcedVisibleId || isStepInPlaystyle(explicit, playstyle))
      ) {
        return explicit;
      }
    }
    return (
      chapterSteps.find((step) => !checked[step.id]) ??
      chapterSteps[0] ??
      rawChapterSteps[0]!
    );
  }, [focusStepId, activeChapter, forcedVisibleId, playstyle, chapterSteps, checked, rawChapterSteps]);

  const focusedGlobalIndex = useMemo(() => {
    const idx = allPlaystyleSteps.findIndex((step) => step.id === activeFocusedStep.id);
    return idx >= 0 ? idx : 0;
  }, [allPlaystyleSteps, activeFocusedStep]);

  const prevFocusStep = focusedGlobalIndex > 0 ? allPlaystyleSteps[focusedGlobalIndex - 1]! : null;
  const nextFocusStep =
    focusedGlobalIndex + 1 < allPlaystyleSteps.length
      ? allPlaystyleSteps[focusedGlobalIndex + 1]!
      : null;

  const nextUpcomingCutoff = useMemo(() => {
    const startIdx = Math.max(0, focusedGlobalIndex);
    for (let i = startIdx; i < allPlaystyleSteps.length; i += 1) {
      const candidate = allPlaystyleSteps[i]!;
      const gate = candidate.preCutoffGate;
      if (!gate) continue;
      const status = evaluatePreCutoffGate(gate, checked, gatePickups);
      if (!status.safeToAdvance) {
        return { step: candidate, gate, remaining: status.remainingCount };
      }
    }
    return null;
  }, [allPlaystyleSteps, focusedGlobalIndex, checked, gatePickups]);

  const stepLabel = `Ch. ${activeFocusedStep.chapter} · Step ${activeFocusedStep.order}: ${safeTitle(
    activeFocusedStep.title,
    activeFocusedStep.spoilerSafeTitle,
    true,
  )}`;
  const cutoffLabel = nextUpcomingCutoff
    ? `Ch. ${nextUpcomingCutoff.step.chapter} · ${safeTitle(nextUpcomingCutoff.gate.title, undefined, true)} (${nextUpcomingCutoff.remaining} remaining)`
    : 'All upcoming missable cutoffs clear';
  useEffect(() => {
    setCompanionTelemetry(stepLabel, cutoffLabel);
  }, [stepLabel, cutoffLabel, setCompanionTelemetry]);

  const handleToggleBookmark = useCallback(
    (chapter: number, stepId: string, isBookmarked: boolean) => {
      setRouteBookmark(isBookmarked ? '' : `ch-${chapter}:${stepId}`);
    },
    [setRouteBookmark],
  );
  const noteKey = activeChapter >= 13 ? 'hard-mode-notes' : 'walkthrough-notes';
  const noteLabel = activeChapter >= 13
    ? (storyCleared || activeChapter >= 14 ? 'Chapters 13–14 & Postgame Notes' : 'Chapter 13 Notes')
    : 'Walkthrough Notes';

  function jumpTo(chapter: number, anchorId?: string) {
    cancelManualFocus.current?.();
    setForcedVisibleId(anchorId ?? null);
    setFocusStepId(anchorId ?? null);
    setActiveChapter(chapter);
    cancelManualFocus.current = scheduleAnchorFocus(anchorId ?? HEADING_ID, () => {
      cancelManualFocus.current = null;
    }, { fallbackId: HEADING_ID });
  }

  function selectChapter(chapter: number) {
    setForcedVisibleId(null);
    setFocusStepId(null);
    setActiveChapter(chapter);
  }

  function completeFocusedAndAdvance() {
    if (!checked[activeFocusedStep.id]) {
      toggleChecked(activeFocusedStep.id);
    }
    if (nextFocusStep) {
      jumpTo(nextFocusStep.chapter, nextFocusStep.id);
    }
  }

  return (
    <div className="space-y-4">
      <header data-region={meta.region} className="atlas-card atlas-titleplate space-y-3 p-5 sm:p-6">
        <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
          <span className="rebirth-ribbon font-bold">
            <BusterCrossedBladesIcon className="h-3.5 w-3.5 shrink-0" />
            <span>A1 · Walkthrough</span>
          </span>
          <span className="atlas-panel-label">
            {activeChapter >= 14 || storyCleared ? 'Chapters 1–14 & Postgame Route' : 'Chapters 1–14 Story Route'}
          </span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">
          <SpoilerRevealTitle
            key={activeChapter}
            safeText={meta.spoilerSafeTitle}
            realText={`Chapter ${activeChapter}: ${meta.officialTitle}`}
            itemLabel={`Chapter ${activeChapter}`}
            spoilerSafe={spoilerSafe}
          />
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          <SpoilerText key={activeChapter} text={meta.summary} spoilerSafe={spoilerSafe} allowReveal />
        </p>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">{meta.region}</span>
          <span className="atlas-stamp atlas-badge-emerald px-2 py-0.5 font-mono font-medium tabular-nums">
            {completedByChapter[activeChapter - 1]!.done} / {completedByChapter[activeChapter - 1]!.total} steps complete
          </span>
          <span className="atlas-stamp atlas-badge-gold px-2 py-0.5 font-mono font-medium tabular-nums">
            {playstyleSummary.label}: {playstyleSummary.percent}%
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--accent-crimson-strong)]">Key Bosses: </span>
          <SpoilerText key={activeChapter} safeText={meta.keyBossesSafe} realText={meta.keyBossesReal} spoilerSafe={spoilerSafe} allowReveal />
        </p>
        <ChapterPager chapter={activeChapter} onSelect={jumpTo} />
      </header>

      <div className="atlas-card p-3 sm:p-4">
        <p className="mb-2 font-atlas text-sm font-bold">Chapter Selector</p>
        <div
          role="tablist"
          aria-label="Walkthrough chapters"
          onKeyDown={(event) => handleTabListKeyDown(event, CHAPTER_TABS, String(activeChapter), (tab) => selectChapter(Number(tab)), CHAPTER_TAB_PREFIX)}
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-7"
        >
          {CHAPTER_META.map(({ chapter, displayNumber, region }, index) => {
            const selected = chapter === activeChapter;
            const { done, total } = completedByChapter[index]!;
            return (
              <button
                key={chapter}
                id={`${CHAPTER_TAB_PREFIX}-tab-${chapter}`}
                type="button"
                role="tab"
                data-region={region}
                aria-selected={selected}
                aria-controls={selected ? CHAPTER_PANEL_ID : undefined}
                aria-label={`${displayNumber}, ${done} of ${total} steps complete`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectChapter(chapter)}
                className={`atlas-touch flex flex-col items-center justify-center gap-0.5 px-1 py-2 text-xs font-bold ${selected ? 'atlas-btn-active' : 'atlas-btn-ghost'} atlas-ribbon-btn`}
              >
                <span>{displayNumber}</span>
                <span className="font-mono tabular-nums text-[var(--text-secondary)]">{done}/{total}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id={CHAPTER_PANEL_ID} aria-labelledby={`${CHAPTER_TAB_PREFIX}-tab-${activeChapter}`} className="space-y-4">
        <section
          aria-label="Side-by-Side Companion & Playstyle Controls"
          data-survey="gold"
          className="atlas-card space-y-3 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rebirth-ribbon font-mono text-[11px] font-bold">
              <Crosshair className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Side-by-Side Companion</span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={focusMode}
                onClick={toggleFocusMode}
                className={`atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold ${
                  focusMode ? 'atlas-btn-active' : 'atlas-btn-ghost'
                }`}
              >
                <Crosshair className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{focusMode ? 'Focus Mode ON' : 'Focus / Current Step'}</span>
              </button>
              <button
                type="button"
                aria-pressed={wakeLock.enabled}
                disabled={!wakeLock.supported}
                onClick={wakeLock.toggle}
                title={
                  wakeLock.supported
                    ? 'Keep your phone or tablet screen awake while following the walkthrough'
                    : 'This browser cannot keep the screen awake'
                }
                className={`atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold disabled:opacity-60 ${
                  wakeLock.enabled ? 'atlas-btn-active' : 'atlas-btn-ghost'
                }`}
              >
                <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {!wakeLock.supported
                    ? 'Keep Screen Awake Unavailable'
                    : wakeLock.active
                      ? 'Screen Awake ON'
                      : wakeLock.enabled
                        ? 'Screen Awake (Pending)'
                        : 'Keep Screen Awake'}
                </span>
              </button>
            </div>
          </div>

          {wakeLock.statusMessage && (
            <p role="status" className="atlas-callout-gold px-3 py-2 text-xs font-medium text-[var(--text-primary)]">
              {wakeLock.statusMessage}
            </p>
          )}

          <PlaystyleSelector
            mode={playstyle}
            onChange={(nextMode) => {
              setForcedVisibleId(null);
              setPlaystyle(nextMode);
            }}
            summary={playstyleSummary}
            compact
            headingId="walkthrough-playstyle-label"
          />

          {/* Live Next Missable Cutoff Callout */}
          {nextUpcomingCutoff ? (
            <div
              className={`${
                nextUpcomingCutoff.gate.recoveryStatus === 'chapter-select'
                  ? 'atlas-callout-gold'
                  : 'atlas-callout-crimson'
              } flex flex-wrap items-center justify-between gap-2 p-2.5 text-xs`}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 font-mono font-bold uppercase tracking-wider text-[var(--text-primary)]">
                    <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Next Missable Cutoff</span>
                  </span>
                  <span className="atlas-badge-muted rounded px-1.5 py-0.5 font-mono font-bold">
                    Ch. {nextUpcomingCutoff.step.chapter} · Step {nextUpcomingCutoff.step.order}
                  </span>
                  <span className="atlas-badge-crimson rounded px-1.5 py-0.5 font-mono font-bold">
                    {nextUpcomingCutoff.remaining} remaining
                  </span>
                  <RecoveryStatusBadge status={nextUpcomingCutoff.gate.recoveryStatus} />
                </div>
                <p className="font-semibold text-[var(--text-primary)]">
                  <SpoilerText text={nextUpcomingCutoff.gate.title} spoilerSafe={spoilerSafe} />
                </p>
              </div>
              {nextUpcomingCutoff.step.id !== activeFocusedStep.id && (
                <button
                  type="button"
                  onClick={() => jumpTo(nextUpcomingCutoff.step.chapter, nextUpcomingCutoff.step.id)}
                  className="atlas-btn-ghost atlas-touch inline-flex shrink-0 items-center gap-1 px-3 py-1.5 text-xs font-bold"
                >
                  <span>Jump to Cutoff</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <div className="atlas-callout-emerald flex items-center gap-2 p-2.5 text-xs font-semibold text-[var(--accent-emerald-strong)]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>No unfinished checklist items before the next cutoff.</span>
            </div>
          )}

          {!focusMode && (
            <>
              {visibleScopeOptions.length > 1 && (
                <div className="border-t border-[var(--border-subtle)] pt-3">
                  <ScopeFilterBar
                    activeScopes={effectiveActiveScopes}
                    visibleScopes={visibleScopeOptions}
                    onToggleScope={(scope) => {
                      setForcedVisibleId(null);
                      if (storyCleared || activeChapter >= 14) {
                        toggleScope(scope);
                      } else {
                        updatePreferences({
                          activeScopes: toggleVisibleScope(activeScopes, visibleScopeOptions, scope),
                        });
                      }
                    }}
                    onResetScopes={() => {
                      setForcedVisibleId(null);
                      updatePreferences({ activeScopes: [...ALL_SCOPES] });
                    }}
                    compact
                  />
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  aria-pressed={hideCompleted}
                  onClick={() => {
                    setForcedVisibleId(null);
                    setHideCompleted(!hideCompleted);
                  }}
                  className={`atlas-touch px-3 py-2 text-xs font-bold ${hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}
                >
                  Hide Completed Steps
                </button>
                <button
                  type="button"
                  disabled={!bookmarkStep}
                  onClick={() => bookmarkStep && jumpTo(bookmarkStep.chapter, bookmarkStep.id)}
                  className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-bold disabled:opacity-60"
                >
                  Jump to Bookmark{bookmarkStep && ` · Ch. ${bookmarkStep.chapter}, Step ${bookmarkStep.order}`}
                </button>
                <p role="status" className="ml-auto text-xs text-[var(--text-secondary)]">
                  Showing {visibleSteps.length} of {chapterSteps.length} {chapterSteps.length === 1 ? 'step' : 'steps'}
                </p>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Cutoff gates, Points of No Return, and unfinished steps stay visible even when filtered.
              </p>
            </>
          )}
        </section>

        {focusMode ? (
          <div className="space-y-3" aria-label="Focused walkthrough step">
            <div className="atlas-card flex flex-wrap items-center justify-between gap-2 p-3">
              <button
                type="button"
                disabled={!prevFocusStep}
                onClick={() => prevFocusStep && jumpTo(prevFocusStep.chapter, prevFocusStep.id)}
                className="atlas-btn-ghost atlas-touch inline-flex min-h-[48px] items-center gap-1.5 px-4 py-2 text-sm font-bold disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Prev</span>
              </button>
              <div className="text-center font-mono text-xs">
                <p className="font-bold text-[var(--text-primary)]">
                  Ch. {activeFocusedStep.chapter} · Step {activeFocusedStep.order}
                </p>
                <p className="text-[var(--text-secondary)]">
                  Route step {focusedGlobalIndex + 1} / {allPlaystyleSteps.length} ({playstyleSummary.label})
                </p>
              </div>
              <button
                type="button"
                onClick={completeFocusedAndAdvance}
                disabled={Boolean(checked[activeFocusedStep.id]) && !nextFocusStep}
                className="atlas-btn-primary atlas-touch inline-flex min-h-[48px] items-center gap-1.5 px-4 py-2 text-sm disabled:opacity-50"
              >
                <span>
                  {checked[activeFocusedStep.id]
                    ? nextFocusStep
                      ? 'Next Step'
                      : 'Route Complete'
                    : nextFocusStep
                      ? 'Complete Step & Advance'
                      : 'Complete Final Step'}
                </span>
                {nextFocusStep && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>

            <StepCard
              key={activeFocusedStep.id}
              step={activeFocusedStep}
              checked={checked}
              gatePickups={gatePickups}
              bookmarked={bookmarkStep?.id === activeFocusedStep.id}
              spoilerSafe={spoilerSafe}
              storyCleared={storyCleared}
              hardDrawerOpenNonce={activeFocusedStep.id === 'step-31' ? hardDrawerOpenNonce : 0}
              toggleChecked={toggleChecked}
              toggleGatePickup={toggleGatePickup}
              onToggleBookmark={handleToggleBookmark}
            />

            <div className="atlas-card grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={!prevFocusStep}
                onClick={() => prevFocusStep && jumpTo(prevFocusStep.chapter, prevFocusStep.id)}
                className="atlas-btn-ghost atlas-touch inline-flex min-h-[48px] items-center justify-center gap-2 px-4 py-2.5 text-sm font-bold disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {prevFocusStep
                    ? `Prev · Ch. ${prevFocusStep.chapter} Step ${prevFocusStep.order}`
                    : 'Start of Route'}
                </span>
              </button>
              <button
                type="button"
                onClick={completeFocusedAndAdvance}
                disabled={Boolean(checked[activeFocusedStep.id]) && !nextFocusStep}
                className="atlas-btn-primary atlas-touch inline-flex min-h-[48px] items-center justify-center gap-2 px-4 py-2.5 text-sm disabled:opacity-50"
              >
                <span>
                  {checked[activeFocusedStep.id]
                    ? nextFocusStep
                      ? `Next · Ch. ${nextFocusStep.chapter} Step ${nextFocusStep.order}`
                      : 'All Route Steps Complete'
                    : nextFocusStep
                      ? `Complete Step & Advance (Ch. ${nextFocusStep.chapter} Step ${nextFocusStep.order})`
                      : 'Complete Final Step'}
                </span>
                {nextFocusStep && <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />}
              </button>
            </div>
          </div>
        ) : (
          <>
            {visibleSteps.length === 0 && (
              <p className="atlas-callout-ocean p-4 text-sm">
                {hideCompleted
                  ? 'All steps and checklists in this chapter are complete.'
                  : 'No completed steps match these filters.'}
              </p>
            )}
            {visibleSteps.map((step) => (
              <StepCard
                key={step.id}
                step={step}
                checked={checked}
                gatePickups={gatePickups}
                bookmarked={bookmarkStep?.id === step.id}
                spoilerSafe={spoilerSafe}
                storyCleared={storyCleared}
                hardDrawerOpenNonce={step.id === 'step-31' ? hardDrawerOpenNonce : 0}
                toggleChecked={toggleChecked}
                toggleGatePickup={toggleGatePickup}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </>
        )}
        <div className="atlas-card p-3">
          <ChapterPager chapter={activeChapter} onSelect={jumpTo} />
        </div>
        <ScratchpadBox
          key={noteKey}
          noteKey={noteKey}
          label={noteLabel}
        />
      </div>
    </div>
  );
}
