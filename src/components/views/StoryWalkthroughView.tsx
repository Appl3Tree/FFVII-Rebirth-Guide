import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, Bookmark, ChevronDown, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { WEAPONS } from '../../data/arsenalTransmuterShops';
import { CHAPTER_META } from '../../data/chapterMeta';
import { ENEMY_INTEL_BESTIARY } from '../../data/enemyIntelBestiary';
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
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { safeTitle } from '../../lib/spoiler';
import { ALL_SCOPES, parseRouteBookmark } from '../../lib/storage';
import type { WalkthroughStep } from '../../types/guide';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope, SCOPE_OPTIONS } from '../ui/scopeUtils';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import {
  AchievementDossierBody,
  ArenaBoutDossierBody,
  CombatSimDossierBody,
  DateCompanionDossierBody,
  EnemyIntelDossierBody,
  ManuscriptDossierBody,
  OddJobDossierBody,
  PianoDossierBody,
  ProtorelicDossierBody,
  QueensBloodCardDossierBody,
  RegionalIntelDossierBody,
  TreasureTroveDossierBody,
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
  renderBody,
}: {
  label: string;
  badgeClass: string;
  badge?: string;
  renderBody: () => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)} className="atlas-inset group">
      <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 font-atlas text-sm font-bold [&::-webkit-details-marker]:hidden">
        <span>{label}</span>
        <span className="flex shrink-0 items-center gap-2">
          {badge && <span className={`${badgeClass} rounded-md px-2 py-0.5 font-mono text-xs`}>{badge}</span>}
          <ChevronDown className="h-4 w-4 text-[var(--text-secondary)] group-open:rotate-180" aria-hidden="true" />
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
  renderDetails,
}: {
  label: string;
  badgeClass: string;
  action: string;
  entries: ReadonlyMap<string, T>;
  name: (entry: T) => string;
  safeName?: (entry: T) => string | undefined;
  renderDetails: (entry: T, spoilerSafe: boolean) => ReactNode;
}): DossierDefinition {
  const EntryRow = memo(function EntryRow({
    entry,
    checked,
    spoilerSafe,
    toggleChecked,
  }: {
    entry: T;
    checked: boolean;
    spoilerSafe: boolean;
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
          {renderDetails(entry, spoilerSafe)}
        </div>
      </li>
    );
  });

  return {
    label,
    badgeClass,
    renderEntries: (ids, { checked, spoilerSafe, toggleChecked }) => (
      <ul role="list" className="space-y-2">
        {ids.map((id) => {
          const entry = entries.get(id);
          if (!entry) return null;
          return (
            <EntryRow
              key={id}
              entry={entry}
              checked={Boolean(checked[id])}
              spoilerSafe={spoilerSafe}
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
    renderDetails: (entry, spoilerSafe) => <EnemyIntelDossierBody entry={entry} spoilerSafe={spoilerSafe} />,
  }),
  linkedJobIds: defineDossier({
    label: 'Odd Jobs',
    badgeClass: 'atlas-badge-ocean',
    action: 'Mark Odd Job complete',
    entries: indexById(ODD_JOBS),
    name: (job) => job.name,
    renderDetails: (job, spoilerSafe) => <OddJobDossierBody job={job} spoilerSafe={spoilerSafe} />,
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
    renderDetails: (proto, spoilerSafe) => <ProtorelicDossierBody proto={proto} spoilerSafe={spoilerSafe} />,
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
    renderDetails: (intel, spoilerSafe) => (
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <DossierFact label="Unlock">{intel.unlockRequirement}</DossierFact>
        <DossierFact label="Normal Drop">{intel.normalDrop}</DossierFact>
        <DossierFact label="Hard Mode Manuscript">{intel.hardModeManuscript}</DossierFact>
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
    renderDetails: (date, spoilerSafe) => <DateCompanionDossierBody date={date} spoilerSafe={spoilerSafe} />,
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
    entries: indexById(WEAPON_MANUSCRIPTS),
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
    renderDetails: (weapon, spoilerSafe) => (
      <dl className="grid gap-2 text-xs sm:grid-cols-2">
        <DossierFact label="Character">{weapon.character}</DossierFact>
        <DossierFact label="Ability">{weapon.ability}</DossierFact>
        <DossierFact label="Where to Find It">
          <SpoilerText text={weapon.acquisition} spoilerSafe={spoilerSafe} />
        </DossierFact>
        <DossierFact label="If You Miss It">
          <SpoilerText text={weapon.vendorFallbackNote} spoilerSafe={spoilerSafe} />
        </DossierFact>
      </dl>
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
const STEP_RELEVANT_IDS = new Map<WalkthroughStep, readonly string[]>();
for (const step of STORY_WALKTHROUGH) {
  const ids: string[] = [step.id];
  for (const field of DOSSIER_KEYS) {
    const linked = step[field];
    if (linked?.length) ids.push(...linked);
  }
  STEP_RELEVANT_IDS.set(step, ids);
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
      <div className="atlas-callout-violet space-y-2 p-3">
        <p><SpoilerText text={overview} spoilerSafe={spoilerSafe} /></p>
        <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          <DossierFact label="Chapter 8 Date">
            <SpoilerText text={chapter8Date.trigger} spoilerSafe={spoilerSafe} />{' '}
            <SpoilerText text={chapter8Date.eligiblePartners} spoilerSafe={spoilerSafe} />
          </DossierFact>
          <DossierFact label="Chapter 12 Date">
            <SpoilerText text={chapter12Date.lockInPoint} spoilerSafe={spoilerSafe} />
          </DossierFact>
        </dl>
      </div>
    </div>
  );
});

interface StepCardProps {
  step: WalkthroughStep;
  checked: Record<string, true>;
  bookmarked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
  onToggleBookmark: (chapter: number, stepId: string, bookmarked: boolean) => void;
}

function areStepCardPropsEqual(prev: StepCardProps, next: StepCardProps): boolean {
  if (
    prev.step !== next.step ||
    prev.bookmarked !== next.bookmarked ||
    prev.spoilerSafe !== next.spoilerSafe ||
    prev.toggleChecked !== next.toggleChecked ||
    prev.onToggleBookmark !== next.onToggleBookmark
  ) {
    return false;
  }
  if (prev.checked === next.checked) return true;
  const relevantIds = STEP_RELEVANT_IDS.get(next.step)!;
  for (let i = 0; i < relevantIds.length; i += 1) {
    const id = relevantIds[i]!;
    if (Boolean(prev.checked[id]) !== Boolean(next.checked[id])) return false;
  }
  return true;
}

const StepCard = memo(function StepCard({
  step,
  checked,
  bookmarked,
  spoilerSafe,
  toggleChecked,
  onToggleBookmark,
}: StepCardProps) {
  const handleStepToggle = useCallback(() => toggleChecked(step.id), [step.id, toggleChecked]);
  const handleBookmark = useCallback(
    () => onToggleBookmark(step.chapter, step.id, bookmarked),
    [step.chapter, step.id, bookmarked, onToggleBookmark],
  );
  const progress = useMemo<DossierProgress>(
    () => ({ checked, spoilerSafe, toggleChecked }),
    [checked, spoilerSafe, toggleChecked],
  );
  const title = safeTitle(step.title, step.spoilerSafeTitle, spoilerSafe);
  const showAffinity = step.id === 'step-10' || step.id === 'step-19';
  return (
    <article id={step.id} tabIndex={-1} className="atlas-card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <AtlasCheckbox
            checked={Boolean(checked[step.id])}
            onChange={handleStepToggle}
            ariaLabel={`Mark Step ${step.order} complete: ${title}`}
          />
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono font-bold">Step {step.order}</span>
              <span className="atlas-badge-ocean rounded px-2 py-0.5">{step.region}</span>
              {step.scopes.map((scope) => (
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
        <div className="atlas-callout-crimson flex items-start gap-2.5 p-3 text-sm font-semibold">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]" aria-hidden="true" />
          <p><SpoilerText text={step.warningBanner} spoilerSafe={spoilerSafe} allowReveal /></p>
        </div>
      )}
      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        <SpoilerText text={step.summary} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      <div className="space-y-1.5">
        <h3 className="font-atlas text-sm font-bold text-[var(--accent-emerald-strong)]">Objectives</h3>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-[var(--accent-emerald)]">
          {step.objectives.map((objective) => (
            <li key={objective}><SpoilerText text={objective} spoilerSafe={spoilerSafe} allowReveal /></li>
          ))}
        </ul>
      </div>
      {step.hardModeTip && (
        <div className="atlas-callout-gold flex items-start gap-2.5 p-3 text-sm">
          <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" aria-hidden="true" />
          <p><strong>Hard Mode Tip: </strong><SpoilerText text={step.hardModeTip} spoilerSafe={spoilerSafe} allowReveal /></p>
        </div>
      )}
      <div className="space-y-2">
        {showAffinity && (
          <InlineDossierDrawer
            label="Affinity & Gold Saucer Date Quick Reference"
            badgeClass="atlas-badge-violet"
            badge={step.chapter === 6 ? 'Ch. 6' : 'Ch. 10'}
            renderBody={() => <AffinityQuickReference beachwear={step.chapter === 6} spoilerSafe={spoilerSafe} />}
          />
        )}
        {DOSSIER_KEYS.map((field) => {
          const ids = step[field];
          if (!ids?.length) return null;
          const dossier = DOSSIERS[field];
          let done = 0;
          for (const id of ids) if (checked[id]) done++;
          return (
            <InlineDossierDrawer
              key={field}
              label={dossier.label}
              badgeClass={dossier.badgeClass}
              badge={`${done} / ${ids.length}`}
              renderBody={() => dossier.renderEntries(ids, progress)}
            />
          );
        })}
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
  const { checked, preferences } = state;
  const { spoilerSafe, activeChapter, routeBookmark, hideCompleted, activeScopes } = preferences;
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const cancelManualFocus = useRef<(() => void) | null>(null);

  useEffect(() => () => cancelManualFocus.current?.(), []);

  useEffect(() => {
    if (pendingNav?.view !== 'walkthrough') return;
    cancelManualFocus.current?.();
    cancelManualFocus.current = null;
    const target = pendingNav.anchorId ? STEP_BY_ID.get(pendingNav.anchorId) : undefined;
    const chapter = target?.chapter ?? pendingNav.chapter;
    if (chapter !== undefined) setActiveChapter(chapter);
    setForcedVisibleId(target?.id ?? null);
    return scheduleAnchorFocus(pendingNav.anchorId ?? HEADING_ID, onConsumeNav, { fallbackId: HEADING_ID });
  }, [pendingNav, onConsumeNav, setActiveChapter]);

  const meta = CHAPTER_META[activeChapter - 1]!;
  const chapterSteps = STEPS_BY_CHAPTER[activeChapter - 1]!;
  const parsedBookmark = parseRouteBookmark(routeBookmark);
  const bookmarkStep = parsedBookmark ? STEP_BY_ID.get(parsedBookmark.stepId) : undefined;
  const checkedForFilter = hideCompleted || activeScopes.length < ALL_SCOPES.length ? checked : null;
  const visibleSteps = useMemo(() => {
    if (!checkedForFilter) return chapterSteps;
    return chapterSteps.filter((step) => {
      if (step.id === forcedVisibleId || step.warningBanner) return true;
      if (!hideCompleted && matchesScope(step.scopes, activeScopes)) return true;
      return STEP_RELEVANT_IDS.get(step)!.some((id) => !checkedForFilter[id]);
    });
  }, [chapterSteps, forcedVisibleId, checkedForFilter, hideCompleted, activeScopes]);
  const completedByChapter = useMemo(() => STEPS_BY_CHAPTER.map((steps) => {
    let done = 0;
    for (const step of steps) if (checked[step.id]) done++;
    return done;
  }), [checked]);
  const handleToggleBookmark = useCallback(
    (chapter: number, stepId: string, isBookmarked: boolean) => {
      setRouteBookmark(isBookmarked ? '' : `ch-${chapter}:${stepId}`);
    },
    [setRouteBookmark],
  );
  const noteKey = activeChapter >= 13 ? 'hard-mode-notes' : 'walkthrough-notes';

  function jumpTo(chapter: number, anchorId?: string) {
    cancelManualFocus.current?.();
    setForcedVisibleId(anchorId ?? null);
    setActiveChapter(chapter);
    cancelManualFocus.current = scheduleAnchorFocus(anchorId ?? HEADING_ID, () => {
      cancelManualFocus.current = null;
    }, { fallbackId: HEADING_ID });
  }

  function selectChapter(chapter: number) {
    setForcedVisibleId(null);
    setActiveChapter(chapter);
  }

  return (
    <div className="space-y-4">
      <header className="atlas-card atlas-crest-rule space-y-3 p-5 sm:p-6">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald-strong)]">
          <span className="atlas-badge-emerald rounded-md px-2 py-0.5">A1</span>
          <span>Atlas 1 · Chapters 1–14 &amp; Postgame Route</span>
        </p>
        <h1 id={HEADING_ID} tabIndex={-1} className="font-atlas text-2xl font-bold tracking-tight sm:text-3xl">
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
          <span className="atlas-badge-ocean rounded px-2 py-0.5">{meta.region}</span>
          <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono tabular-nums">
            {completedByChapter[activeChapter - 1]} / {chapterSteps.length} steps complete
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
          {CHAPTER_META.map(({ chapter, displayNumber }, index) => {
            const selected = chapter === activeChapter;
            const done = completedByChapter[index];
            const total = STEPS_BY_CHAPTER[index]!.length;
            return (
              <button
                key={chapter}
                id={`${CHAPTER_TAB_PREFIX}-tab-${chapter}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={selected ? CHAPTER_PANEL_ID : undefined}
                aria-label={`${displayNumber}, ${done} of ${total} steps complete`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectChapter(chapter)}
                className={`atlas-touch flex flex-col items-center justify-center gap-0.5 px-1 py-2 text-xs font-bold ${selected ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}
              >
                <span>{displayNumber}</span>
                <span className="font-mono tabular-nums text-[var(--text-secondary)]">{done}/{total}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div role="tabpanel" id={CHAPTER_PANEL_ID} aria-labelledby={`${CHAPTER_TAB_PREFIX}-tab-${activeChapter}`} className="space-y-4">
        <section aria-label="Walkthrough filters and bookmark" className="atlas-card space-y-3 p-4">
          <ScopeFilterBar
            activeScopes={activeScopes}
            onToggleScope={(scope) => {
              setForcedVisibleId(null);
              toggleScope(scope);
            }}
            onResetScopes={() => {
              setForcedVisibleId(null);
              updatePreferences({ activeScopes: [...ALL_SCOPES] });
            }}
            compact
          />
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
            Cutoff warnings and unfinished steps or checklist items stay visible, even outside your selected scopes.
          </p>
        </section>
        {visibleSteps.length === 0 && (
          <p className="atlas-callout-ocean p-4 text-sm">
            {hideCompleted
              ? 'All steps and inline checklists in this chapter are complete.'
              : 'All steps in this chapter are complete, and none match the selected scopes.'}
          </p>
        )}
        {visibleSteps.map((step) => (
          <StepCard
            key={step.id}
            step={step}
            checked={checked}
            bookmarked={bookmarkStep?.id === step.id}
            spoilerSafe={spoilerSafe}
            toggleChecked={toggleChecked}
            onToggleBookmark={handleToggleBookmark}
          />
        ))}
        <div className="atlas-card p-3">
          <ChapterPager chapter={activeChapter} onSelect={jumpTo} />
        </div>
        <ScratchpadBox
          key={noteKey}
          noteKey={noteKey}
          label={activeChapter >= 13 ? 'Hard Mode Scratchpad' : 'Walkthrough Scratchpad'}
        />
      </div>
    </div>
  );
}
