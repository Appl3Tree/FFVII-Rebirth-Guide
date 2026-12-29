import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AssessReticleIcon, FolioConstellationIcon } from '../ui/GameIcons';
import { ENEMY_INTEL_BESTIARY, ENEMY_SKILL_LIST } from '../../data/enemyIntelBestiary';
import { getProgressSummary } from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { EnemyIntelBucket, EnemyIntelEntry } from '../../types/guide';
import { SurveyMeterSvg } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { EnemyIntelDossierBody } from './entryBodies';

const PAGE_SIZE = 40;
const BUCKETS = [
  'All',
  'Grasslands',
  'Junon',
  'Corel',
  'Gongaga',
  'Cosmo Canyon',
  'Nibel',
  'Meridian Ocean',
  'Story & Finale',
  'Combat Simulator & Arena',
] as const satisfies readonly ('All' | EnemyIntelBucket)[];

interface BestiaryFilters {
  bucket: (typeof BUCKETS)[number];
  query: string;
  traps: boolean;
  bosses: boolean;
  arena: boolean;
}

const DEFAULT_FILTERS: BestiaryFilters = {
  bucket: 'All', query: '', traps: false, bosses: false, arena: false,
};

const TOGGLES = [
  ['traps', 'Assess Traps Only'],
  ['bosses', 'Bosses Only'],
  ['arena', 'VR / Arena Only'],
] as const;

const EnemySkillQuickReference = memo(function EnemySkillQuickReference({
  spoilerSafe,
}: {
  spoilerSafe: boolean;
}) {
  return (
    <details className="atlas-card group p-4 sm:p-5">
      <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-3 rounded [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2 font-atlas text-lg font-bold">
          <FolioConstellationIcon className="h-4 w-4 shrink-0 text-[var(--accent-gold-strong)]" />
          {ENEMY_SKILL_LIST.length} Enemy Skill Materia Abilities
        </span>
        <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <p className="atlas-callout-gold my-3 p-3 text-sm leading-relaxed">
        <strong>Getting hit does not teach Enemy Skills in Rebirth.</strong> Clear Chadley&apos;s
        Biological Intel simulations to unlock them. Later bouts require regional Assess scans,
        Classified Intel wins, and a higher Enemy Skill Materia level.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {ENEMY_SKILL_LIST.map((skill) => (
          <article key={skill.id} className="atlas-inset space-y-2 p-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-atlas font-bold">{skill.skillName}</p>
              <span className="atlas-badge-gold rounded px-2 py-0.5 font-mono text-xs">{skill.atbCost} ATB</span>
            </div>
            <p className="font-semibold text-[var(--accent-ocean-strong)]">
              <SpoilerText text={skill.simName} spoilerSafe={spoilerSafe} />
            </p>
            <p className="text-[var(--text-secondary)]">
              <SpoilerText text={skill.effect} spoilerSafe={spoilerSafe} />
            </p>
            <p className="text-[var(--text-secondary)]">
              <strong>How to unlock: </strong>
              <SpoilerText text={skill.unlockGate} spoilerSafe={spoilerSafe} />
            </p>
            {skill.discrepancyNote && (
              <p className="atlas-callout-ocean p-2 text-xs">
                <SpoilerText text={skill.discrepancyNote} spoilerSafe={spoilerSafe} />
              </p>
            )}
          </article>
        ))}
      </div>
    </details>
  );
});

const BestiaryCard = memo(function BestiaryCard({
  entry, title, assessed, spoilerSafe, toggleChecked,
}: {
  entry: EnemyIntelEntry;
  title: string;
  assessed: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const nonRegionBucket =
    entry.bucket === 'Story & Finale' || entry.bucket === 'Combat Simulator & Arena';
  return (
    <article
      id={entry.id}
      tabIndex={-1}
      aria-label={title}
      data-region={nonRegionBucket ? undefined : entry.bucket}
      data-survey={nonRegionBucket ? 'crimson' : undefined}
      className="atlas-card space-y-3 p-4"
    >
      <div className="flex items-center gap-2">
        <AtlasCheckbox checked={assessed} onChange={() => toggleChecked(entry.id)} ariaLabel={`Mark ${title} as assessed`} />
        <h3 className="min-w-0 font-atlas text-base font-bold">
          {entry.spoilerSafeName ? (
            <SpoilerRevealTitle safeText={entry.spoilerSafeName} realText={entry.name} spoilerSafe={spoilerSafe} />
          ) : title}
        </h3>
      </div>
      <EnemyIntelDossierBody entry={entry} spoilerSafe={spoilerSafe} />
    </article>
  );
});

export function EnemyIntelBestiaryView({
  pendingNav,
  onConsumeNav,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, setHideCompleted } = useGuideProgress();
  const { spoilerSafe, platform, hideCompleted: hideAssessed } = state.preferences;
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideStateRef = useRef({ checked: state.checked, hide: hideAssessed });

  useEffect(() => {
    hideStateRef.current = { checked: state.checked, hide: hideAssessed };
  }, [state.checked, hideAssessed]);

  const { bestiaryDone, bestiaryTotal } = useMemo(
    () => getProgressSummary(state.checked, platform),
    [state.checked, platform],
  );
  const foldedHaystacks = useMemo(() => ENEMY_INTEL_BESTIARY.map((entry) => {
    const title = safeTitle(entry.name, entry.spoilerSafeName, spoilerSafe);
    const number = String(entry.intelNumber).padStart(3, '0');
    const details = redactSpoilers(
      `${entry.encounterNotes} ${entry.damageAffinities} ${entry.statusImmunities} ${entry.pressureAndStagger} ${entry.dropsStealMorph} ${entry.tacticalNotes} ${entry.assessTrapWarning ?? ''}`,
      spoilerSafe,
    );
    const tags = `${entry.isBoss ? 'boss ' : ''}${entry.vrOnly ? 'vr arena simulator ' : ''}${entry.assessTrapWarning ? 'assess trap' : ''}`;
    return {
      entry,
      title,
      haystack: foldSearch(`${entry.id} #${number} ${entry.intelNumber} ${title} ${entry.bucket} ${tags} ${details}`),
    };
  }), [spoilerSafe]);

  const tokens = useMemo(() => tokenizeQuery(filters.query), [filters.query]);
  const matches = useMemo(() => {
    if (filters.bucket === 'All' && !filters.traps && !filters.bosses && !filters.arena && tokens.length === 0) {
      return foldedHaystacks;
    }
    return foldedHaystacks.filter(({ entry, haystack }) => (
      (filters.bucket === 'All' || entry.bucket === filters.bucket) &&
      (!filters.traps || Boolean(entry.assessTrapWarning)) &&
      (!filters.bosses || Boolean(entry.isBoss)) &&
      (!filters.arena || Boolean(entry.vrOnly)) &&
      matchesFoldedTokens(haystack, tokens)
    ));
  }, [foldedHaystacks, filters.bucket, filters.traps, filters.bosses, filters.arena, tokens]);

  const checkedForHide = hideAssessed ? state.checked : null;
  const visibleEntries = useMemo(() => checkedForHide
    ? matches.filter(({ entry }) => entry.id === forcedVisibleId || !checkedForHide[entry.id])
    : matches,
  [matches, checkedForHide, forcedVisibleId]);
  const page = useMemo(() => visibleEntries.length > visibleCount
    ? visibleEntries.slice(0, visibleCount)
    : visibleEntries,
  [visibleEntries, visibleCount]);

  useEffect(() => {
    if (pendingNav?.view !== 'bestiary') return;
    const anchor = pendingNav.anchorId;
    if (!anchor) {
      onConsumeNav();
      return;
    }
    setFilters(DEFAULT_FILTERS);
    setForcedVisibleId(anchor);
    const targetIndex = ENEMY_INTEL_BESTIARY.findIndex((entry) => entry.id === anchor);
    let renderedIndex = targetIndex;
    if (targetIndex >= 0 && hideStateRef.current.hide) {
      renderedIndex = 0;
      for (let i = 0; i < targetIndex; i += 1) {
        if (!hideStateRef.current.checked[ENEMY_INTEL_BESTIARY[i]!.id]) {
          renderedIndex += 1;
        }
      }
    }
    const pinnedLimit = Math.max(
      PAGE_SIZE,
      Math.ceil((renderedIndex + 1) / PAGE_SIZE) * PAGE_SIZE,
    );
    setVisibleCount(pinnedLimit);
    return scheduleAnchorFocus(anchor, onConsumeNav, { fallbackId: 'bestiary-top' });
  }, [pendingNav, onConsumeNav]);

  function updateFilters(patch: Partial<BestiaryFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setForcedVisibleId(null);
    setVisibleCount(PAGE_SIZE);
  }

  function resetFilters() {
    updateFilters(DEFAULT_FILTERS);
    if (hideAssessed) setHideCompleted(false);
  }

  return (
    <div className="space-y-5">
      <header data-survey="crimson" className="atlas-card atlas-titleplate grid gap-4 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="space-y-2">
          <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
            <span className="rebirth-ribbon font-bold">
              <AssessReticleIcon className="h-3.5 w-3.5 shrink-0" />
              <span>A4 · Enemy Report</span>
            </span>
            <span className="atlas-panel-label">Field Ecology &amp; Tactical Analysis</span>
          </p>
          <h1 id="bestiary-top" tabIndex={-1} className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">
            Enemy Intel Bestiary (230 Entries)
          </h1>
          <p className="max-w-2xl text-sm text-[var(--text-secondary)]">
            Log every Assess scan. Check the warnings for one-time encounters, enemies that join a
            fight late, and foes found only in the simulator or arena.
          </p>
        </div>
        <div className="atlas-inset space-y-2 p-3 lg:min-w-56">
          <p className="flex flex-wrap justify-between gap-2 font-mono text-xs font-medium">
            <span id="bestiary-progress-label">Enemy Intel Assessed</span>
            <span className="text-[var(--accent-crimson-strong)]">{bestiaryDone} / {bestiaryTotal}</span>
          </p>
          <SurveyMeterSvg
            value={bestiaryDone}
            max={bestiaryTotal}
            tone="crimson"
            ariaLabelledBy="bestiary-progress-label"
          />
        </div>
      </header>

      <EnemySkillQuickReference spoilerSafe={spoilerSafe} />

      <section aria-labelledby="bestiary-entries-heading" className="space-y-4">
        <div className="atlas-card space-y-3 p-4">
          <h2 id="bestiary-entries-heading" className="font-atlas text-lg font-bold">Enemy Intel directory</h2>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
            <label className="space-y-1 text-sm font-semibold">
              <span>Search Enemy Intel</span>
              <input type="search" value={filters.query} onChange={(e) => updateFilters({ query: e.target.value })}
                placeholder="Name, intel number, encounter, or weakness"
                className="atlas-control block w-full px-3 text-sm font-normal" />
            </label>
            <label className="space-y-1 text-sm font-semibold">
              <span>Region or encounter group</span>
              <select value={filters.bucket} onChange={(e) => updateFilters({ bucket: e.target.value as BestiaryFilters['bucket'] })}
                className="atlas-control block w-full px-2 text-sm font-normal">
                {BUCKETS.map((bucket) => <option key={bucket}>{bucket}</option>)}
              </select>
            </label>
          </div>
          <div role="group" aria-label="Enemy Intel filters" className="flex flex-wrap gap-2">
            {TOGGLES.map(([key, label]) => (
              <button key={key} type="button" aria-pressed={filters[key]} onClick={() => updateFilters({ [key]: !filters[key] })}
                className={`atlas-touch px-3 py-2 text-sm ${filters[key] ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                {label}
              </button>
            ))}
            <button type="button" aria-pressed={hideAssessed} onClick={() => {
              setHideCompleted(!hideAssessed);
              setForcedVisibleId(null);
              setVisibleCount(PAGE_SIZE);
            }} className={`atlas-touch px-3 py-2 text-sm ${hideAssessed ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
              Hide Assessed
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              Showing {page.length} of {visibleEntries.length} matching entries
            </p>
            {(filters.bucket !== 'All' || filters.query || filters.traps || filters.bosses || filters.arena || hideAssessed) && (
              <button type="button" onClick={resetFilters} className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-semibold">
                Reset filters
              </button>
            )}
          </div>
        </div>

        {page.length === 0 ? (
          <p className="atlas-inset p-5 text-sm text-[var(--text-secondary)]">No enemies match these filters.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {page.map(({ entry, title }) => (
              <BestiaryCard key={entry.id} entry={entry} title={title}
                assessed={Boolean(state.checked[entry.id])} toggleChecked={toggleChecked} spoilerSafe={spoilerSafe} />
            ))}
          </div>
        )}
        {visibleCount < visibleEntries.length && (
          <button
            type="button"
            onClick={() => {
              const nextFirstId = visibleEntries[page.length]?.entry.id;
              setVisibleCount((current) => current + PAGE_SIZE);
              if (nextFirstId) {
                scheduleAnchorFocus(nextFirstId, () => {});
              }
            }}
            className="atlas-btn-primary atlas-touch w-full px-4 py-2 text-sm sm:w-auto"
          >
            Load {Math.min(PAGE_SIZE, visibleEntries.length - page.length)} more enemies
          </button>
        )}
      </section>

      <ScratchpadBox noteKey="bestiary-notes" label="Enemy Intel & Assess Notes"
        placeholder="Record missed scans or encounters where you want to equip Assess…" />
    </div>
  );
}
