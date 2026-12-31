import { useMemo, type ReactNode } from 'react';
import { ArrowRight, Bookmark, ChevronDown } from 'lucide-react';
import { CHAPTER_META, CRITICAL_WATCHPOINTS } from '../../data/chapterMeta';
import {
  ALL_CACHE_IDS, ALL_CHOCOBO_STOP_IDS, ALL_HARD_CHAPTER_IDS, ALL_JOB_IDS,
  getPlaystyleProgressSummary, getProgressSummary, STEP_ORDER_BY_ID,
} from '../../data/progressIds';
import { useCompanionMode } from '../../hooks/useCompanionMode';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { safeTitle } from '../../lib/spoiler';
import { parseRouteBookmark } from '../../lib/storage';
import type { ActiveView, CriticalWatchpoint, GuidePlatform } from '../../types/guide';
import { ChapterSelectAndHardModeSvg } from '../svg/ChapterSelectAndHardModeSvg';
import { SurveyMeterSvg, type SurveyMeterTone } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { GameEmblem } from '../ui/GameEmblem';
import {
  AssessReticleIcon,
  GaiaHorizonCompassIcon,
  GoldSaucerTroveIcon,
  MateriaArsenalIcon,
  PlayLogTrophyIcon,
  RemnawaveTowerIcon,
  WatchpointSparkIcon,
} from '../ui/GameIcons';
import { PlaystyleSelector, RecoveryStatusBadge } from '../ui/PlaystyleSelector';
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
  { view: 'world', label: 'World Intel', code: 'A2', survey: 'ocean', Icon: RemnawaveTowerIcon },
  { view: 'trove', label: 'Trove & VR', code: 'A3', survey: 'gold', Icon: GoldSaucerTroveIcon },
  { view: 'bestiary', label: 'Bestiary', code: 'A4', survey: 'crimson', Icon: AssessReticleIcon },
  { view: 'arsenal', label: 'Arsenal', code: 'A5', survey: 'violet', Icon: MateriaArsenalIcon },
  { view: 'trophies', label: 'Trophies & Editions', code: 'A6', survey: 'emerald', Icon: PlayLogTrophyIcon },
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
  tone = 'emerald',
  percent,
}: {
  label: string;
  done: number;
  total: number;
  tone?: SurveyMeterTone;
  percent?: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2">
        <span className="text-sm font-medium text-[var(--text-primary)]">{label}</span>
        <span className="font-mono text-xs font-medium tabular-nums text-[var(--text-secondary)]">
          {done} / {total}{percent !== undefined && ` (${percent}%)`}
        </span>
      </div>
      <SurveyMeterSvg
        value={done}
        max={total}
        tone={tone}
        ariaLabel={label}
        ariaValueText={`${done} of ${total} milestones`}
      />
    </div>
  );
}

function ProgressCard({
  title,
  survey,
  children,
}: {
  title: string;
  survey?: SurveyMeterTone;
  children: ReactNode;
}) {
  return (
    <div
      data-survey={survey && survey !== 'emerald' ? survey : undefined}
      className="atlas-card space-y-3 p-4"
    >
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
  const { playstyle, setPlaystyle } = useCompanionMode();
  const { checked, preferences } = state;
  const { activeChapter, platform, reviewedWatchpoints, routeBookmark, spoilerSafe } = preferences;
  const summary = useMemo(() => getProgressSummary(checked, platform), [checked, platform]);
  const playstyleSummary = useMemo(
    () => getPlaystyleProgressSummary(checked, platform, playstyle),
    [checked, platform, playstyle],
  );
  const reviews = useMemo(() => new Set(reviewedWatchpoints), [reviewedWatchpoints]);

  const bookmark = parseRouteBookmark(routeBookmark);
  const bookmarkedOrder = bookmark ? STEP_ORDER_BY_ID[bookmark.stepId] : undefined;
  const resumeChapter = bookmark?.chapter ?? activeChapter;
  const resumeAnchor = bookmarkedOrder !== undefined ? bookmark?.stepId : undefined;
  const achievementLabel = platform === 'pc' || platform === 'xbox' ? 'Achievements' : 'Trophies';

  return (
    <div className="space-y-6">
      {/* Open, Borderless Wide Horizon Title Stage — Crimson-Amber & Obsidian Twin-Flame Meteor */}
      <header className="rebirth-horizon-stage space-y-5">
        <div className="mx-auto max-w-4xl">
          <GameEmblem className="mx-auto block h-auto w-full max-w-[760px]" />
        </div>

        <div className="mx-auto max-w-4xl space-y-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="rebirth-ribbon font-mono text-[11px] font-bold">
              <GaiaHorizonCompassIcon className="h-3.5 w-3.5 shrink-0" />
              <span>Folio 00 · Gaia Expedition Atlas</span>
            </span>
          </div>

          <h1 className="font-atlas text-2xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
            <span className="sr-only">Final Fantasy VII Rebirth — </span>
            Gaia Expedition 100% Atlas
          </h1>

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
            Chart all six open-world regions and the Meridian Ocean from Nibelheim to the postgame.
            Track Chadley World Intel, Folios, Queen&apos;s Blood, Johnny&apos;s Treasure Trove, and every
            trophy and Play Log milestone.
          </p>

          <div className="space-y-1.5 pt-1">
            <p className="font-mono text-xs font-bold tabular-nums">
              <span className="rebirth-leader-tag font-mono text-[11px] font-bold">
                {playstyleSummary.label} · {playstyleSummary.percent}% Charted ({playstyleSummary.done}/{playstyleSummary.total})
              </span>
            </p>
            <p className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
              World Intel {summary.worldIntelDone}/{summary.worldIntelTotal}
              <span aria-hidden="true" className="mx-2 text-[var(--border-subtle)]">·</span>
              Trove {summary.troveDone}/{summary.troveTotal}
              <span aria-hidden="true" className="mx-2 text-[var(--border-subtle)]">·</span>
              Folios {summary.manuscriptsDone}/{summary.manuscriptsTotal}
              <span aria-hidden="true" className="mx-2 text-[var(--border-subtle)]">·</span>
              Queen&apos;s Blood {summary.qbCardsDone}/{summary.qbCardsTotal}
            </p>
          </div>
        </div>

        <div className="rebirth-horizon-rule" aria-hidden="true" />

        {/* Platform Selection Strip */}
        <div className="mx-auto max-w-4xl space-y-2.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p id="hub-platform-label" className="font-atlas text-sm font-bold text-[var(--text-primary)]">
              Choose your platform
            </p>
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              {summary.hasSystemAchievements
                ? `${summary.platformAchTotal} ${achievementLabel} · ${summary.overallTotal} guide milestones · Ch. 1–14 · Party Lv. 10`
                : `Switch 2 · ${summary.overallTotal} guide milestones, no system achievements · Ch. 1–14`}
            </p>
          </div>
          <div role="group" aria-labelledby="hub-platform-label" className="flex flex-wrap gap-2">
            {PLATFORMS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={platform === id}
                onClick={() => setPlatform(id)}
                className={`atlas-touch px-3 py-2 text-xs font-bold sm:text-sm ${platform === id ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Playstyle Mode Selector Strip (local-only companion setting) */}
        <div className="mx-auto max-w-4xl border-t border-[var(--border-subtle)] pt-3.5">
          <PlaystyleSelector
            mode={playstyle}
            onChange={setPlaystyle}
            summary={playstyleSummary}
            headingId="hub-playstyle-label"
          />
        </div>
      </header>

      <section aria-labelledby="hub-route-heading" data-survey="gold" className="atlas-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="hub-route-heading" className="flex items-center gap-2 font-atlas text-lg font-bold">
              <Bookmark className="h-4 w-4 text-[var(--accent-gold-strong)]" aria-hidden="true" />
              Resume Your Route
            </h2>
            <p className="mt-1 font-mono text-xs text-[var(--text-secondary)]">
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
        <nav
          aria-label="Quick launch"
          className="grid gap-2 border-t border-[var(--border-subtle)] pt-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {QUICK_LAUNCH.map(({ view, label, code, survey, Icon }) => (
            <button
              key={view}
              type="button"
              data-survey={survey}
              onClick={() => onNavigateView(view)}
              className="rebirth-quick-blade atlas-touch flex items-center gap-2.5 px-3 py-2 text-left text-xs font-bold"
            >
              <span className="atlas-emblem" aria-hidden="true">
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block font-mono text-[11px] font-medium text-[var(--text-muted)]">
                  {code}
                </span>
                <span className="block truncate text-[var(--text-primary)]">{label}</span>
              </span>
            </button>
          ))}
        </nav>
      </section>

      <section aria-labelledby="hub-progress-heading" className="space-y-3">
        <h2 id="hub-progress-heading" className="font-atlas text-xl font-extrabold tracking-tight">Expedition Progress</h2>
        <div className="atlas-callout-emerald space-y-2 p-4">
          <ProgressMeter
            label={`Active Playstyle · ${playstyleSummary.label}`}
            done={playstyleSummary.done}
            total={playstyleSummary.total}
            percent={playstyleSummary.percent}
          />
          <p className="text-xs text-[var(--text-secondary)]">
            {playstyle === '100%'
              ? 'This measures the guide’s main checklist, not the in-game Play Log. Track the extra Play Log goals separately below.'
              : `Recalculated for ${playstyleSummary.label}. Full True 100% Guide Checklist: ${summary.overallDone} / ${summary.overallTotal} (${summary.overallPercent}%).`}
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <ProgressCard title="Story & World" survey="emerald">
            <ProgressMeter label="Story Steps" done={summary.stepsDone} total={summary.stepsTotal} />
            <ProgressMeter label="Odd Jobs" done={summary.jobsDone} total={summary.jobsTotal} tone="ocean" />
            <ProgressMeter label="World Intel" done={summary.worldIntelDone} total={summary.worldIntelTotal} tone="ocean" />
          </ProgressCard>
          <ProgressCard title="Collectibles & Mastery" survey="gold">
            <ProgressMeter label="Johnny's Treasure Trove" done={summary.troveDone} total={summary.troveTotal} tone="gold" />
            <ProgressMeter label="Queen's Blood Cards" done={summary.qbCardsDone} total={summary.qbCardsTotal} tone="crimson" />
            <ProgressMeter label="Weapon Manuscripts" done={summary.manuscriptsDone} total={summary.manuscriptsTotal} tone="violet" />
          </ProgressCard>
          <ProgressCard title="Combat & Awards" survey="ocean">
            <ProgressMeter label="Chadley VR" done={summary.vrDone} total={summary.vrTotal} tone="crimson" />
            <ProgressMeter label="Enemy Intel Assessed" done={summary.bestiaryDone} total={summary.bestiaryTotal} tone="crimson" />
            {summary.hasSystemAchievements ? (
              <ProgressMeter
                label={`Platform ${achievementLabel}`}
                done={summary.platformAchDone}
                total={summary.platformAchTotal}
                tone="gold"
              />
            ) : (
              <p className="atlas-badge-emerald inline-block rounded px-2.5 py-1 font-mono text-xs font-medium">
                Switch 2 · No system achievements
              </p>
            )}
          </ProgressCard>
        </div>

        <details className="atlas-card group">
          <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left">
            <span className="min-w-0">
              <span className="block font-atlas text-sm font-bold text-[var(--text-primary)]">
                Detailed Progress Breakdown
              </span>
              <span className="block font-mono text-xs text-[var(--text-muted)]">
                Regional intel, arenas, weapons &amp; Play Log checklists
              </span>
            </span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-3 border-t border-[var(--border-subtle)] p-4 md:grid-cols-3">
            <div className="space-y-3">
              <h3 className="font-atlas text-sm font-bold text-[var(--text-primary)]">
                World Intel &amp; Dates
              </h3>
              <ProgressMeter label="Regional Sites" done={summary.regionalIntelDone} total={summary.regionalIntelTotal} tone="ocean" />
              <ProgressMeter label="Protorelics" done={summary.protoDone} total={summary.protoTotal} tone="ocean" />
              <ProgressMeter label="Excavations" done={summary.excDone} total={summary.excTotal} tone="ocean" />
              <ProgressMeter label="Moogle Emporiums" done={summary.moogleDone} total={summary.moogleTotal} tone="ocean" />
              <ProgressMeter label="Classified Intel" done={summary.classifiedDone} total={summary.classifiedTotal} tone="ocean" />
              <ProgressMeter label="Ch. 12 Dates" done={summary.datesDone} total={summary.datesTotal} tone="violet" />
            </div>
            <div className="space-y-3">
              <h3 className="font-atlas text-sm font-bold text-[var(--text-primary)]">
                Arenas, Piano &amp; Weapons
              </h3>
              <ProgressMeter label="Shinra Manor VR" done={summary.shinraSimDone} total={summary.shinraSimTotal} tone="crimson" />
              <ProgressMeter label="Musclehead Colosseum" done={summary.colosseumDone} total={summary.colosseumTotal} tone="crimson" />
              <ProgressMeter label="Beast Battleground" done={summary.beastBgDone} total={summary.beastBgTotal} tone="crimson" />
              <ProgressMeter label="Piano Sheets" done={summary.pianoDone} total={summary.pianoTotal} tone="gold" />
              <ProgressMeter label="Weapons" done={summary.weaponsDone} total={summary.weaponsTotal} tone="violet" />
              <p className="text-xs text-[var(--text-secondary)]">
                At Lv. 70, all 16 Manuscripts per character bring them to 440 SP and Weapon Lv. 9.
              </p>
            </div>
            <div className="space-y-3">
              <h3 className="font-atlas text-sm font-bold text-[var(--text-primary)]">
                Play Log Checklists
              </h3>
              <ProgressMeter label="Chocobo Stops" done={summary.chocoboStopsDone} total={ALL_CHOCOBO_STOP_IDS.length} />
              <ProgressMeter label="Treasure Caches" done={summary.cachesDone} total={ALL_CACHE_IDS.length} tone="gold" />
              <ProgressMeter label="Gold-Star Odd Jobs" done={summary.perfectJobsDone} total={ALL_JOB_IDS.length} tone="gold" />
              <ProgressMeter label="Hard Mode Chapter Clears" done={summary.hardChaptersDone} total={ALL_HARD_CHAPTER_IDS.length} tone="crimson" />
            </div>
          </div>
        </details>
      </section>

      <section aria-labelledby="hub-watchpoints-heading" data-survey="crimson" className="atlas-card space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="hub-watchpoints-heading" className="flex items-center gap-2 font-atlas text-xl font-bold">
            <WatchpointSparkIcon className="h-5 w-5 text-[var(--accent-crimson-strong)]" />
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
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    <span className={`${severity.badge} rounded px-2 py-0.5`}>{severity.label}</span>
                    <span className="atlas-badge-muted rounded px-2 py-0.5">{watchpoint.chapterLabel}</span>
                    <RecoveryStatusBadge status={watchpoint.recoveryStatus} />
                  </div>
                  <h3 className="font-atlas text-sm font-bold">{title}</h3>
                  <p className="text-xs font-semibold text-[var(--accent-gold-strong)]">
                    When: <SpoilerText text={watchpoint.cutoff} spoilerSafe={spoilerSafe} />
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    <SpoilerText text={watchpoint.action} spoilerSafe={spoilerSafe} allowReveal />
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    <strong className="text-[var(--text-primary)]">Recovery: </strong>
                    <SpoilerText text={watchpoint.recoveryNote} spoilerSafe={spoilerSafe} />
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
        <h2 id="hub-chapters-heading" className="font-atlas text-xl font-extrabold tracking-tight">Gaia Expedition Chapters</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {CHAPTER_META.map((chapter) => (
            <article
              key={chapter.chapter}
              data-region={chapter.region}
              className="atlas-card flex flex-col gap-2.5 p-4"
            >
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="atlas-badge-emerald rounded px-2 py-0.5 font-mono font-medium">{chapter.displayNumber}</span>
                <span className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">{chapter.region}</span>
                {chapter.chapter === activeChapter && (
                  <span className="rebirth-leader-tag font-mono text-[11px] font-bold">Current Chapter</span>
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
