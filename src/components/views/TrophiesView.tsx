import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight } from 'lucide-react';
import { PlayLogTrophyIcon } from '../ui/GameIcons';
import { getProgressSummary } from '../../data/progressIds';
import {
  FF7RB_ACHIEVEMENTS,
  PATCH_AND_STREAMLINED_NOTES,
  PLATFORM_EDITION_MATRIX,
  SAVE_DATA_BONUSES,
} from '../../data/trophiesAndEditions';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { redactSpoilers, safeTitle } from '../../lib/spoiler';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type { AchievementEntry, ActiveView, GuidePlatform } from '../../types/guide';
import { SurveyMeterSvg } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { AchievementDossierBody } from './entryBodies';

const PAGE_SIZE = 40;
const PLATFORM_LABELS: Record<GuidePlatform, string> = {
  ps5: 'PS5', ps5pro: 'PS5 Pro', pc: 'PC', xbox: 'Xbox Play Anywhere', switch2: 'Switch 2',
};
const GRADES = ['All', 'Platinum', 'Gold', 'Silver', 'Bronze'] as const satisfies readonly ('All' | AchievementEntry['psGrade'])[];
const TAGS = ['All', 'Story', 'Combat', 'Exploration', 'World Intel', 'Minigames & Trove', 'Hard & VR'] as const satisfies readonly ('All' | AchievementEntry['tag'])[];

type NavigateView = (view: ActiveView, chapter?: number, anchorId?: string) => void;
type TrophyFilters = { grade: (typeof GRADES)[number]; tag: (typeof TAGS)[number]; query: string };
const DEFAULT_FILTERS: TrophyFilters = { grade: 'All', tag: 'All', query: '' };

function formatGuideTarget(ach: AchievementEntry): string {
  if (ach.targetView === 'walkthrough' && ach.targetChapter !== undefined) {
    return `Open Chapter ${ach.targetChapter} Walkthrough`;
  }
  const anchor = ach.targetAnchorId;
  switch (ach.targetView) {
    case 'walkthrough':
      return 'Open Story Walkthrough';
    case 'world':
      if (anchor?.startsWith('proto-')) return 'Open Protorelic Intel';
      if (anchor?.startsWith('job-')) return 'Open Odd Jobs';
      if (anchor?.startsWith('mog-')) return 'Open Moogle Emporium';
      return 'Open World Intel, Jobs & Dates';
    case 'trove':
      if (anchor === 'trove-panel-manuscripts' || anchor?.startsWith('ms-')) return 'Go to Manuscripts & Caps';
      if (anchor === 'qb-summary' || anchor?.startsWith('qb-')) return "Go to Queen's Blood Guide";
      if (anchor === 'trove-panel-playlog') return 'Open 19-Row Play Log';
      if (anchor === 'trove-panel-vr' || anchor?.startsWith('vr-') || anchor?.startsWith('sm-')) return 'Open Combat Simulator';
      if (anchor?.startsWith('piano-')) return 'Open Piano Songs';
      if (anchor === 'trove-panel-trove' || anchor?.startsWith('trove-')) return 'Open Treasure Trove';
      return 'Open Trove, Minigames & VR';
    case 'bestiary':
      return 'Open Enemy Intel Bestiary';
    case 'arsenal':
      if (anchor === 'arsenal-panel-materia' || anchor?.startsWith('mat-')) return 'Go to Materia Encyclopedia';
      if (anchor === 'arsenal-panel-shops' || anchor?.startsWith('shop-')) return 'Go to Chadley & Shops';
      if (anchor === 'arsenal-panel-weapons' || anchor?.startsWith('wpn-')) return 'Open Weapons Checklist';
      return 'Open Arsenal, Transmuter & Shops';
    case 'hub':
      return 'Open Expedition Hub';
    case 'trophies':
      return anchor === ach.id ? 'Jump to this trophy' : 'Open Trophies & Editions';
  }
}

const AchievementCard = memo(function AchievementCard({
  ach, title, earned, spoilerSafe, toggleChecked, onNavigateView,
}: {
  ach: AchievementEntry;
  title: string;
  earned: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
  onNavigateView: NavigateView;
}) {
  return (
    <article id={ach.id} tabIndex={-1} aria-label={title} className="atlas-card flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <AtlasCheckbox checked={earned} onChange={() => toggleChecked(ach.id)} ariaLabel={`Mark ${title} as earned`} />
        <h3 className="min-w-0 font-atlas text-base font-bold">
          <SpoilerRevealTitle safeText={ach.spoilerSafeName} realText={ach.name} spoilerSafe={spoilerSafe} />
        </h3>
      </div>
      <AchievementDossierBody ach={ach} spoilerSafe={spoilerSafe} />
      <div className="mt-auto border-t border-[var(--border-subtle)] pt-2">
        <button type="button" onClick={() => onNavigateView(ach.targetView, ach.targetChapter, ach.targetAnchorId)}
          className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-3 py-2 text-left text-xs font-semibold">
          {formatGuideTarget(ach)}
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
});

const PatchHistory = memo(function PatchHistory({ spoilerSafe }: { spoilerSafe: boolean }) {
  return (
    <section aria-labelledby="patch-alerts-heading" className="space-y-3">
      <h2 id="patch-alerts-heading" className="font-atlas text-xl font-bold">Patch History &amp; June 2026 Streamlined Progression</h2>
      {PATCH_AND_STREAMLINED_NOTES.map((note) => (
        <article key={note.id} className={`${note.severity === 'warning' ? 'atlas-callout-crimson' : 'atlas-callout-ocean'} space-y-2 p-4`}>
          <p className="font-mono text-xs text-[var(--text-secondary)]">{note.versionLabel} · {note.date} · {note.platforms}</p>
          <h3 className="flex items-start gap-2 font-atlas font-bold">
            {note.severity === 'warning' && <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--accent-crimson-strong)]" aria-hidden="true" />}
            {note.headline}
          </h3>
          <p className="text-sm leading-relaxed">
            <SpoilerText text={note.summary} spoilerSafe={spoilerSafe} />
          </p>
          {note.warningDetail && (
            <p className="border-t border-[var(--border-subtle)] pt-2 text-sm font-semibold leading-relaxed">
              <SpoilerText text={note.warningDetail} spoilerSafe={spoilerSafe} />
            </p>
          )}
        </article>
      ))}
    </section>
  );
});

const PlatformEditionMatrix = memo(function PlatformEditionMatrix({ platform }: { platform: GuidePlatform }) {
  return (
    <section className="atlas-card space-y-3 p-4 sm:p-5" aria-labelledby="edition-matrix-heading">
      <h2 id="edition-matrix-heading" className="font-atlas text-xl font-bold">5-Platform Edition Matrix</h2>
      <div role="region" aria-labelledby="edition-matrix-heading" tabIndex={0} className="overflow-x-auto rounded-lg border border-[var(--border-subtle)]">
        <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
          <caption className="sr-only">Platform release dates, achievement systems, features, and save bonuses</caption>
          <thead className="bg-[var(--bg-inset)] font-mono text-xs text-[var(--text-secondary)]">
            <tr>
              <th scope="col" className="p-3">Platform / Edition</th>
              <th scope="col" className="p-3">Release</th>
              <th scope="col" className="p-3">Trophies / Achievements</th>
              <th scope="col" className="p-3">Features &amp; Patches</th>
              <th scope="col" className="p-3">Save Data Bonuses</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {PLATFORM_EDITION_MATRIX.map((row) => (
              <tr key={row.platform} className={row.platform === platform ? 'bg-[var(--accent-emerald-soft)]' : undefined}>
                <th scope="row" className="p-3 align-top font-atlas font-bold">
                  {row.editionTitle}
                  {row.platform === platform && <span className="atlas-badge-emerald mt-2 inline-block rounded px-2 py-0.5 font-mono text-xs">Selected</span>}
                </th>
                <td className="p-3 align-top text-[var(--text-secondary)]">{row.releaseDate}</td>
                <td className="p-3 align-top">{row.achievementSummary}</td>
                <td className="p-3 align-top text-[var(--text-secondary)]">
                  <ul className="list-disc space-y-1 pl-4">
                    {row.keyFeatures.map((feature) => <li key={feature}>{feature}</li>)}
                  </ul>
                </td>
                <td className="p-3 align-top text-[var(--text-secondary)]">{row.saveBonusNote}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
});

const SaveDataBonuses = memo(function SaveDataBonuses() {
  return (
    <section aria-labelledby="save-bonuses-heading" className="space-y-3">
      <h2 id="save-bonuses-heading" className="font-atlas text-xl font-bold">Remake, INTERmission &amp; Demo Save Data Bonuses</h2>
      <p className="atlas-callout-emerald p-3 text-sm">You do not need these bonuses for a complete Play Log or all trophies and achievements.</p>
      <div className="grid gap-3 md:grid-cols-3">
        {SAVE_DATA_BONUSES.map((bonus) => (
          <article key={bonus.id} className="atlas-card space-y-2 p-4 text-sm">
            <span className="atlas-badge-emerald inline-block rounded px-2 py-0.5 font-mono text-xs font-bold">
              {bonus.requiredFor100 ? 'Required for 100%' : 'Optional Bonus'}
            </span>
            <h3 className="font-atlas text-base font-bold">{bonus.sourceTitle}</h3>
            <p className="font-semibold text-[var(--accent-gold-strong)]">{bonus.reward}</p>
            <p className="text-[var(--text-secondary)]"><strong>Where to claim: </strong>{bonus.claimWindow}</p>
            <p className="text-[var(--text-secondary)]">{bonus.platformNotes}</p>
          </article>
        ))}
      </div>
    </section>
  );
});

export function TrophiesView({
  pendingNav,
  onConsumeNav,
  onNavigateView,
}: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
  onNavigateView: NavigateView;
}) {
  const { state, toggleChecked, setPlatform, setHideCompleted } = useGuideProgress();
  const { spoilerSafe, platform, hideCompleted: hideEarned } = state.preferences;
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideStateRef = useRef({ checked: state.checked, hide: hideEarned });

  useEffect(() => {
    hideStateRef.current = { checked: state.checked, hide: hideEarned };
  }, [state.checked, hideEarned]);

  const summary = useMemo(() => getProgressSummary(state.checked, platform), [state.checked, platform]);
  const hasAchievements = summary.hasSystemAchievements;
  const done = hasAchievements ? summary.platformAchDone : summary.overallDone;
  const total = hasAchievements ? summary.platformAchTotal : summary.overallTotal;
  const isPlayStation = platform === 'ps5' || platform === 'ps5pro';

  const foldedHaystacks = useMemo(() => FF7RB_ACHIEVEMENTS.map((ach) => {
    const title = safeTitle(ach.name, ach.spoilerSafeName, spoilerSafe);
    const number = String(ach.number).padStart(2, '0');
    const details = redactSpoilers(`${ach.description} ${ach.guideTip}`, spoilerSafe);
    return {
      ach,
      title,
      haystack: foldSearch(`${ach.id} #${number} ${ach.number} ${title} ${ach.psGrade} ${ach.tag} ${details} ${ach.hidden ? 'hidden' : ''}`),
    };
  }), [spoilerSafe]);
  const tokens = useMemo(() => tokenizeQuery(filters.query), [filters.query]);
  const matches = useMemo(() => {
    if (filters.grade === 'All' && filters.tag === 'All' && tokens.length === 0) {
      return foldedHaystacks;
    }
    return foldedHaystacks.filter(({ ach, haystack }) => (
      (filters.grade === 'All' || ach.psGrade === filters.grade) &&
      (filters.tag === 'All' || ach.tag === filters.tag) &&
      matchesFoldedTokens(haystack, tokens)
    ));
  }, [foldedHaystacks, filters.grade, filters.tag, tokens]);

  const checkedForHide = hideEarned ? state.checked : null;
  const visibleAchievements = useMemo(() => checkedForHide
    ? matches.filter(({ ach }) => ach.id === forcedVisibleId || !checkedForHide[ach.id])
    : matches,
  [matches, checkedForHide, forcedVisibleId]);
  const page = useMemo(() => visibleAchievements.length > visibleCount
    ? visibleAchievements.slice(0, visibleCount)
    : visibleAchievements,
  [visibleAchievements, visibleCount]);

  useEffect(() => {
    if (pendingNav?.view !== 'trophies') return;
    const anchor = pendingNav.anchorId;
    if (!anchor) {
      onConsumeNav();
      return;
    }
    setFilters(DEFAULT_FILTERS);
    setForcedVisibleId(anchor);
    const targetIndex = FF7RB_ACHIEVEMENTS.findIndex((ach) => ach.id === anchor);
    let renderedIndex = targetIndex;
    if (targetIndex >= 0 && hideStateRef.current.hide) {
      renderedIndex = 0;
      for (let i = 0; i < targetIndex; i += 1) {
        if (!hideStateRef.current.checked[FF7RB_ACHIEVEMENTS[i]!.id]) {
          renderedIndex += 1;
        }
      }
    }
    const pinnedLimit = Math.max(
      PAGE_SIZE,
      Math.ceil((renderedIndex + 1) / PAGE_SIZE) * PAGE_SIZE,
    );
    setVisibleCount(pinnedLimit);
    return scheduleAnchorFocus(anchor, onConsumeNav, { fallbackId: 'trophies-top' });
  }, [pendingNav, onConsumeNav]);

  function updateFilters(patch: Partial<TrophyFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
    setVisibleCount(PAGE_SIZE);
    setForcedVisibleId(null);
  }

  function resetFilters() {
    updateFilters(DEFAULT_FILTERS);
    if (hideEarned) setHideCompleted(false);
  }

  return (
    <div className="space-y-6">
      <header data-survey="gold" className="atlas-card atlas-titleplate space-y-4 p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="space-y-2">
            <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
              <span className="rebirth-ribbon font-bold">
                <PlayLogTrophyIcon className="h-3.5 w-3.5 shrink-0" />
                <span>A6 · Play Log</span>
              </span>
              <span className="atlas-panel-label">Trophies, Achievements &amp; Edition Intel</span>
            </p>
            <h1 id="trophies-top" tabIndex={-1} className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">Trophies &amp; Editions</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Track every trophy and achievement, compare editions, and check which settings to leave off until you&apos;ve earned their trophies.
            </p>
          </div>
          <div className="atlas-inset space-y-2 p-3 lg:min-w-56">
            <p className="flex flex-wrap justify-between gap-3 font-mono text-xs font-medium">
              <span id="trophies-progress-label">
                {!hasAchievements ? 'Atlas Milestones' : isPlayStation ? 'Trophies Earned' : 'Achievements Earned'}
              </span>
              <span className="text-[var(--accent-gold-strong)]">{done} / {total}</span>
            </p>
            <SurveyMeterSvg
              value={done}
              max={total}
              tone={hasAchievements ? 'gold' : 'ocean'}
              ariaLabelledBy="trophies-progress-label"
            />
          </div>
        </div>
        <div role="group" aria-label="Platform edition" className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          {PLATFORM_EDITION_MATRIX.map(({ platform: option }) => (
            <button key={option} type="button" aria-pressed={platform === option} onClick={() => setPlatform(option)}
              className={`atlas-touch px-3 py-2 text-sm ${platform === option ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
              {PLATFORM_LABELS[option]}
            </button>
          ))}
        </div>
        {!hasAchievements && (
          <div className="atlas-callout-ocean flex flex-wrap items-center gap-3 p-3 text-sm">
            <p className="flex-1 basis-60">
              <strong>Switch 2 has no system achievements.</strong> The game uses its 19-row Play Log instead.
              The meter counts Atlas milestones, and the trophy checklist below is an optional reference.
            </p>
            <button type="button" onClick={() => onNavigateView('trove', undefined, 'trove-panel-playlog')}
              className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold">
              Open 19-Row Play Log <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </header>

      <PatchHistory spoilerSafe={spoilerSafe} />

      <section aria-labelledby="trophies-checklist-heading" className="space-y-4">
        <div className="atlas-card space-y-3 p-4">
          <h2 id="trophies-checklist-heading" className="font-atlas text-xl font-bold">
            All {FF7RB_ACHIEVEMENTS.length} Trophies &amp; Achievements
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
            <label className="space-y-1 text-sm font-semibold">
              <span>Search trophies and achievements</span>
              <input type="search" value={filters.query} onChange={(e) => updateFilters({ query: e.target.value })}
                placeholder="Name, requirement, or guide tip" className="atlas-control block w-full px-3 text-sm font-normal" />
            </label>
            <label className="space-y-1 text-sm font-semibold">
              <span>Grade</span>
              <select value={filters.grade} onChange={(e) => updateFilters({ grade: e.target.value as TrophyFilters['grade'] })}
                className="atlas-control block w-full px-2 text-sm font-normal">
                {GRADES.map((grade) => <option key={grade}>{grade}</option>)}
              </select>
            </label>
            <label className="space-y-1 text-sm font-semibold">
              <span>Tag</span>
              <select value={filters.tag} onChange={(e) => updateFilters({ tag: e.target.value as TrophyFilters['tag'] })}
                className="atlas-control block w-full px-2 text-sm font-normal">
                {TAGS.map((tag) => <option key={tag}>{tag}</option>)}
              </select>
            </label>
            <button type="button" aria-pressed={hideEarned} onClick={() => {
              setHideCompleted(!hideEarned);
              setVisibleCount(PAGE_SIZE);
              setForcedVisibleId(null);
            }} className={`atlas-touch px-3 py-2 text-sm ${hideEarned ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
              Hide Earned
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2">
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              Showing {page.length} of {visibleAchievements.length} matching entries
            </p>
            {(filters.grade !== 'All' || filters.tag !== 'All' || filters.query || hideEarned) && (
              <button type="button" onClick={resetFilters} className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-semibold">
                Reset filters
              </button>
            )}
          </div>
        </div>

        {page.length === 0 ? (
          <p className="atlas-inset p-5 text-sm text-[var(--text-secondary)]">No trophies or achievements match these filters.</p>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {page.map(({ ach, title }) => (
              <AchievementCard key={ach.id} ach={ach} title={title} earned={Boolean(state.checked[ach.id])}
                spoilerSafe={spoilerSafe} toggleChecked={toggleChecked} onNavigateView={onNavigateView} />
            ))}
          </div>
        )}
        {visibleCount < visibleAchievements.length && (
          <button
            type="button"
            onClick={() => {
              const nextFirstId = visibleAchievements[page.length]?.ach.id;
              setVisibleCount((current) => current + PAGE_SIZE);
              if (nextFirstId) {
                scheduleAnchorFocus(nextFirstId, () => {});
              }
            }}
            className="atlas-btn-primary atlas-touch w-full px-4 py-2 text-sm sm:w-auto"
          >
            Load {Math.min(PAGE_SIZE, visibleAchievements.length - page.length)} more trophies and achievements
          </button>
        )}
      </section>

      <PlatformEditionMatrix platform={platform} />
      <SaveDataBonuses />
    </div>
  );
}
