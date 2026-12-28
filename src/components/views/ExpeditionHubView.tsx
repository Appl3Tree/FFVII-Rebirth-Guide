import { useMemo, type ReactNode } from 'react';
import { ArrowRight, Award, Bookmark, Gem, Globe2, ShieldAlert, Skull, Swords } from 'lucide-react';
import { CHAPTER_META, CRITICAL_WATCHPOINTS } from '../../data/chapterMeta';
import {
  ALL_CACHE_IDS, ALL_CHOCOBO_STOP_IDS, ALL_HARD_CHAPTER_IDS, ALL_JOB_IDS,
  getProgressSummary, STEP_ORDER_BY_ID,
} from '../../data/progressIds';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { safeTitle } from '../../lib/spoiler';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, CriticalWatchpoint, GuidePlatform } from '../../types/guide';
import { ChapterSelectAndHardModeSvg } from '../svg/ChapterSelectAndHardModeSvg';
import { GaiaCompassSvg } from '../svg/GaiaCompassSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerText } from '../ui/SpoilerText';

const PLATFORMS = [
  { id: 'ps5', label: 'PS5' },
  { id: 'ps5pro', label: 'PS5 Pro' },
  { id: 'pc', label: 'PC (Steam/Epic)' },
  { id: 'xbox', label: 'Xbox Play Anywhere' },
  { id: 'switch2', label: 'Switch 2' },
] as const satisfies readonly { id: GuidePlatform; label: string }[];

const QUICK_LAUNCH = [
  { view: 'world', label: 'World Intel', Icon: Globe2, accent: 'text-[var(--accent-ocean-strong)]' },
  { view: 'trove', label: 'Trove & VR', Icon: Gem, accent: 'text-[var(--accent-gold-strong)]' },
  { view: 'bestiary', label: 'Bestiary', Icon: Skull, accent: 'text-[var(--accent-crimson-strong)]' },
  { view: 'arsenal', label: 'Arsenal', Icon: Swords, accent: 'text-[var(--accent-violet-strong)]' },
  { view: 'trophies', label: 'Trophies & Editions', Icon: Award, accent: 'text-[var(--accent-emerald-strong)]' },
] as const;

const WATCHPOINT_SEVERITY = {
  critical: { label: 'Critical', badge: 'atlas-badge-crimson' },
  warning: { label: 'Warning', badge: 'atlas-badge-gold' },
  info: { label: 'Planning Note', badge: 'atlas-badge-ocean' },
} satisfies Record<CriticalWatchpoint['severity'], { label: string; badge: string }>;

function ProgressMeter({
  label,
  done,
  total,
  accent,
  percent,
}: {
  label: string;
  done: number;
  total: number;
  accent?: string;
  percent?: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
        <span className="font-mono text-xs font-bold tabular-nums text-[var(--text-secondary)]">
          {done} / {total}{percent !== undefined && ` (${percent}%)`}
        </span>
      </div>
      <progress
        className={`atlas-progress w-full ${accent ?? ''}`}
        value={done}
        max={total}
        aria-label={label}
        aria-valuetext={`${done} of ${total} milestones`}
      />
    </div>
  );
}

function ProgressCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="atlas-card space-y-3 p-4">
      <h3 className="font-atlas font-bold text-[var(--text-primary)]">{title}</h3>
      {children}
    </div>
  );
}

export function ExpeditionHubView({
  onNavigateView,
}: {
  onNavigateView: (view: ActiveView, chapter?: number, anchorId?: string) => void;
}) {
  const { state, setPlatform, toggleReviewedWatchpoint } = useGuideProgress();
  const { checked, preferences } = state;
  const { activeChapter, platform, reviewedWatchpoints, routeBookmark, spoilerSafe } = preferences;
  const summary = useMemo(() => getProgressSummary(checked, platform), [checked, platform]);
  const reviews = useMemo(() => new Set(reviewedWatchpoints), [reviewedWatchpoints]);

  const bookmark = parseRouteBookmark(routeBookmark);
  const bookmarkedOrder = bookmark ? STEP_ORDER_BY_ID[bookmark.stepId] : undefined;
  const resumeChapter = bookmark?.chapter ?? activeChapter;
  const resumeAnchor = bookmarkedOrder !== undefined ? bookmark?.stepId : undefined;
  const achievementLabel = platform === 'pc' || platform === 'xbox' ? 'Achievements' : 'Trophies';

  return (
    <div className="space-y-6">
      <header className="atlas-card atlas-crest-rule p-5 sm:p-6">
        <p className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald-strong)]">
          <span className="atlas-badge-emerald rounded-md px-2 py-0.5">A0</span>
          <span>Atlas 0 · Gaia Expedition Command Center</span>
        </p>
        <h1 className="mt-2 flex items-center gap-3 font-atlas text-2xl font-bold tracking-tight sm:text-4xl">
          <GaiaCompassSvg size={44} className="shrink-0" />
          <span>Gaia Expedition Atlas</span>
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          Your Final Fantasy VII Rebirth guide from Nibelheim to the postgame. Follow the story,
          keep track of what you find, and plan your next trip across Gaia.
        </p>
        <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <p id="hub-platform-label" className="font-atlas text-sm font-bold">Choose your platform</p>
          <div role="group" aria-labelledby="hub-platform-label" className="flex flex-wrap gap-2">
            {PLATFORMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={platform === id}
                onClick={() => setPlatform(id)}
                className={`atlas-touch px-3 py-2 text-sm ${platform === id ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <p role="status" className="text-sm text-[var(--text-secondary)]">
            {summary.hasSystemAchievements
              ? `${summary.platformAchTotal} ${achievementLabel} · ${summary.overallTotal} guide milestones`
              : `Switch 2 · ${summary.overallTotal} guide milestones, no system achievements`}
          </p>
        </div>
      </header>

      <section aria-labelledby="hub-route-heading" className="atlas-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="hub-route-heading" className="flex items-center gap-2 font-atlas text-lg font-bold">
              <Bookmark className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              Resume Your Route
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {bookmarkedOrder !== undefined
                ? `Bookmark: Ch. ${resumeChapter} · Step ${bookmarkedOrder}`
                : `Ch. ${resumeChapter} · No bookmarked step`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('walkthrough', resumeChapter, resumeAnchor)}
            className="atlas-btn-primary atlas-touch inline-flex items-center gap-2 px-4 py-2 text-sm"
          >
            Continue Chapter {resumeChapter}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Quick launch" className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-3">
          {QUICK_LAUNCH.map(({ view, label, Icon, accent }) => (
            <button
              key={view}
              type="button"
              onClick={() => onNavigateView(view)}
              className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold"
            >
              <Icon className={`h-4 w-4 shrink-0 ${accent}`} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      </section>

      <section aria-labelledby="hub-progress-heading" className="space-y-3">
        <h2 id="hub-progress-heading" className="font-atlas text-xl font-bold">Expedition Progress</h2>
        <div className="atlas-callout-emerald space-y-2 p-4">
          <ProgressMeter
            label="Guide Checklist"
            done={summary.overallDone}
            total={summary.overallTotal}
            percent={summary.overallPercent}
          />
          <p className="text-xs text-[var(--text-secondary)]">
            This measures the guide’s main checklist, not the in-game Play Log. Track the extra Play Log goals separately below.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <ProgressCard title="Story, Jobs & Dates">
            <ProgressMeter label="Story Steps" done={summary.stepsDone} total={summary.stepsTotal} />
            <ProgressMeter label="Odd Jobs" done={summary.jobsDone} total={summary.jobsTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Ch. 12 Dates" done={summary.datesDone} total={summary.datesTotal} accent="atlas-progress-violet" />
          </ProgressCard>
          <ProgressCard title="World Intel">
            <ProgressMeter label="World Intel" done={summary.worldIntelDone} total={summary.worldIntelTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Regional Sites" done={summary.regionalIntelDone} total={summary.regionalIntelTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Protorelics" done={summary.protoDone} total={summary.protoTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Excavations" done={summary.excDone} total={summary.excTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Moogle Emporiums" done={summary.moogleDone} total={summary.moogleTotal} accent="atlas-progress-ocean" />
            <ProgressMeter label="Classified Intel" done={summary.classifiedDone} total={summary.classifiedTotal} accent="atlas-progress-ocean" />
          </ProgressCard>
          <ProgressCard title="Trove, Piano & Cards">
            <ProgressMeter label="Johnny's Treasure Trove" done={summary.troveDone} total={summary.troveTotal} accent="atlas-progress-gold" />
            <ProgressMeter label="Piano Sheets" done={summary.pianoDone} total={summary.pianoTotal} accent="atlas-progress-gold" />
            <ProgressMeter label="Queen's Blood Cards" done={summary.qbCardsDone} total={summary.qbCardsTotal} accent="atlas-progress-crimson" />
          </ProgressCard>
          <ProgressCard title="Weapon Mastery">
            <ProgressMeter label="Weapon Manuscripts" done={summary.manuscriptsDone} total={summary.manuscriptsTotal} accent="atlas-progress-violet" />
            <p className="text-xs text-[var(--text-secondary)]">
              At Lv. 70, all 16 Manuscripts per character bring them to 440 SP and Weapon Lv. 9.
            </p>
            <ProgressMeter label="Weapons" done={summary.weaponsDone} total={summary.weaponsTotal} accent="atlas-progress-violet" />
          </ProgressCard>
          <ProgressCard title="Combat Simulators & Arenas">
            <ProgressMeter label="Chadley VR" done={summary.vrDone} total={summary.vrTotal} accent="atlas-progress-crimson" />
            <ProgressMeter label="Shinra Manor VR" done={summary.shinraSimDone} total={summary.shinraSimTotal} accent="atlas-progress-crimson" />
            <ProgressMeter label="Musclehead Colosseum" done={summary.colosseumDone} total={summary.colosseumTotal} accent="atlas-progress-crimson" />
            <ProgressMeter label="Beast Battleground" done={summary.beastBgDone} total={summary.beastBgTotal} accent="atlas-progress-crimson" />
          </ProgressCard>
          <ProgressCard title="Play Log Checklists">
            <ProgressMeter label="Chocobo Stops" done={summary.chocoboStopsDone} total={ALL_CHOCOBO_STOP_IDS.length} />
            <ProgressMeter label="Treasure Caches" done={summary.cachesDone} total={ALL_CACHE_IDS.length} accent="atlas-progress-gold" />
            <ProgressMeter label="Gold-Star Odd Jobs" done={summary.perfectJobsDone} total={ALL_JOB_IDS.length} accent="atlas-progress-gold" />
            <ProgressMeter label="Hard Mode Chapter Clears" done={summary.hardChaptersDone} total={ALL_HARD_CHAPTER_IDS.length} accent="atlas-progress-crimson" />
          </ProgressCard>
          <ProgressCard title="Enemy Intel & Platform Awards">
            <ProgressMeter label="Enemy Intel Assessed" done={summary.bestiaryDone} total={summary.bestiaryTotal} accent="atlas-progress-crimson" />
            {summary.hasSystemAchievements ? (
              <ProgressMeter
                label={`Platform ${achievementLabel}`}
                done={summary.platformAchDone}
                total={summary.platformAchTotal}
                accent="atlas-progress-gold"
              />
            ) : (
              <p className="atlas-badge-emerald inline-block rounded-md px-2.5 py-1 text-xs font-bold">
                Switch 2 · No system achievements
              </p>
            )}
          </ProgressCard>
        </div>
      </section>

      <section aria-labelledby="hub-watchpoints-heading" className="atlas-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="hub-watchpoints-heading" className="flex items-center gap-2 font-atlas text-xl font-bold">
            <ShieldAlert className="h-5 w-5 text-[var(--accent-crimson-strong)]" aria-hidden="true" />
            Critical Expedition Watchpoints
          </h2>
          <span className="atlas-badge-emerald rounded-md px-2.5 py-1 font-mono text-xs font-bold">
            {reviews.size} / {CRITICAL_WATCHPOINTS.length} reviewed
          </span>
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Check these reminders before moving on. Chapter Select can recover missed items after the story.
        </p>
        <div className="grid gap-3 lg:grid-cols-2">
          {CRITICAL_WATCHPOINTS.map((watchpoint) => {
            const severity = WATCHPOINT_SEVERITY[watchpoint.severity];
            const title = safeTitle(watchpoint.title, undefined, spoilerSafe);
            return (
              <article key={watchpoint.id} className="atlas-inset flex items-start gap-2 p-3">
                <AtlasCheckbox
                  checked={reviews.has(watchpoint.id)}
                  onChange={() => toggleReviewedWatchpoint(watchpoint.id)}
                  ariaLabel={`Mark watchpoint reviewed: ${title}`}
                />
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div className="flex flex-wrap gap-1.5 text-xs font-semibold">
                    <span className={`${severity.badge} rounded px-2 py-0.5`}>{severity.label}</span>
                    <span className="atlas-badge-muted rounded px-2 py-0.5">{watchpoint.chapterLabel}</span>
                  </div>
                  <h3 className="font-atlas text-sm font-bold">{title}</h3>
                  <p className="text-xs font-semibold text-[var(--accent-gold-strong)]">
                    When: <SpoilerText text={watchpoint.cutoff} spoilerSafe={spoilerSafe} />
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    <SpoilerText text={watchpoint.action} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <button
                    type="button"
                    aria-label={`Jump to Target: ${title}`}
                    onClick={() => onNavigateView(watchpoint.targetView, watchpoint.targetChapter, watchpoint.targetAnchorId)}
                    className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold"
                  >
                    Jump to Target <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="hub-chapters-heading" className="space-y-3">
        <h2 id="hub-chapters-heading" className="font-atlas text-xl font-bold">Gaia Expedition Chapters</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {CHAPTER_META.map((chapter) => (
            <article key={chapter.chapter} className="atlas-card flex flex-col gap-2.5 p-4">
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono font-bold">{chapter.displayNumber}</span>
                <span className="atlas-badge-ocean rounded px-2 py-0.5 font-semibold">{chapter.region}</span>
                {chapter.chapter === activeChapter && (
                  <span className="atlas-badge-gold rounded px-2 py-0.5 font-semibold">Current Chapter</span>
                )}
              </div>
              <h3 className="font-atlas font-bold">
                <SpoilerText
                  safeText={chapter.spoilerSafeTitle}
                  realText={`Chapter ${chapter.chapter}: ${chapter.officialTitle}`}
                  spoilerSafe={spoilerSafe}
                />
              </h3>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                <SpoilerText text={chapter.summary} spoilerSafe={spoilerSafe} />
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--accent-crimson-strong)]">Key Bosses: </span>
                <SpoilerText safeText={chapter.keyBossesSafe} realText={chapter.keyBossesReal} spoilerSafe={spoilerSafe} />
              </p>
              {chapter.warningNote && (
                <p className="atlas-callout-gold px-3 py-2 text-xs">
                  <SpoilerText text={chapter.warningNote} spoilerSafe={spoilerSafe} />
                </p>
              )}
              <button
                type="button"
                onClick={() => onNavigateView('walkthrough', chapter.chapter)}
                className="atlas-btn-ghost atlas-touch mt-auto inline-flex items-center justify-between gap-2 px-3 py-2 text-sm font-semibold"
              >
                Open {chapter.displayNumber} Walkthrough
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="hub-postgame-heading" className="atlas-card space-y-3 p-4 sm:p-5">
        <h2 id="hub-postgame-heading" className="font-atlas text-xl font-bold">Chapter Select & Hard Mode</h2>
        <div className="atlas-inset overflow-x-auto p-2">
          <ChapterSelectAndHardModeSvg />
        </div>
      </section>

      <ScratchpadBox noteKey="hub-notes" label="Gaia Expedition Scratchpad" />
    </div>
  );
}
