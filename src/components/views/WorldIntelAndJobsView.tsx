import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { RemnawaveTowerIcon } from '../ui/GameIcons';
import { EXPLORATION_SITES } from '../../data/explorationSites';
import { ALL_CACHE_IDS, ALL_CHOCOBO_STOP_IDS, calcProgressPercent, getPerfectJobId, getProgressSummary } from '../../data/progressIds';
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
  REGION_INTEL_SUMMARIES,
} from '../../data/worldIntelAndJobs';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { cleanSpoilerText, safeTitle } from '../../lib/spoiler';
import { ALL_SCOPES } from '../../lib/storage';
import { foldSearch, matchesFoldedTokens, tokenizeQuery } from '../../lib/textSearch';
import type {
  ClassifiedIntelEntry,
  DateCompanionEntry,
  ExcavationEntry,
  MoogleEmporiumEntry,
  OddJobEntry,
  ProtorelicEntry,
  RegionalIntelItemEntry,
} from '../../types/guide';
import { GaiaWorldIntelSvg } from '../svg/GaiaWorldIntelSvg';
import { SurveyMeterSvg } from '../svg/SurveyMeterSvg';
import { AtlasCheckbox } from '../ui/AtlasCheckbox';
import { ScratchpadBox } from '../ui/ScratchpadBox';
import { SpoilerRevealTitle, SpoilerText } from '../ui/SpoilerText';
import { ScopeFilterBar } from '../ui/scopeFilter';
import { matchesScope } from '../ui/scopeUtils';
import { handleTabListKeyDown, scheduleAnchorFocus, type NavigationRequest } from '../ui/tabListNav';
import { DateCompanionDossierBody, OddJobDossierBody, ProtorelicDossierBody, RegionalIntelDossierBody } from './entryBodies';
import { ExplorationSiteList } from './ExplorationSiteList';

const WORLD_TABS = [
  { id: 'regions', label: 'World Intel' },
  { id: 'explore', label: 'Stops & Caches' },
  { id: 'jobs', label: 'Odd Jobs' },
  { id: 'dates', label: 'Relationships & Dates' },
  { id: 'unlocks', label: 'Regional Unlocks' },
] as const;
type WorldTab = (typeof WORLD_TABS)[number]['id'];
const WORLD_TAB_IDS = WORLD_TABS.map((tab) => tab.id);

const REGIONS = REGION_INTEL_SUMMARIES.map((row) => row.region);
const JOB_REGIONS = REGIONS.filter((region) => ODD_JOBS.some((job) => job.region === region));
const JOB_COMPANIONS = ['Aerith', 'Tifa', 'Barret', 'Red XIII', 'Yuffie', 'None'] as const;
const CHIP_COUNT = EXCAVATIONS.reduce((total, entry) => total + entry.chips.length, 0);
const PAGE_SIZE = 40;
const INTEL_GROUPS = [
  { id: 'regional', label: 'Regional Intel (all types)', title: `${REGIONAL_INTEL_ITEMS.length} Regional Intel Sites` },
  { id: 'proto', label: 'Protorelics', title: `${PROTORELICS.length} Protorelic Phenomena` },
  { id: 'exc', label: 'Excavations', title: `${EXCAVATIONS.length} Excavation Dig Sites / ${CHIP_COUNT} Chips` },
  { id: 'mog', label: 'Moogle Emporiums', title: `${MOOGLE_EMPORIUMS.length} Moogle Emporiums` },
  { id: 'cls', label: 'Classified Intel', title: `${CLASSIFIED_INTEL.length} Classified Intel Bosses` },
] as const;
type IntelGroup = (typeof INTEL_GROUPS)[number]['id'];
const REGIONAL_INTEL_LABELS = {
  'Chocobo Intel': 'Chocobo Intel',
  'Activation Intel': 'Activation Towers',
  'Fiend Intel': 'Fiend Intel',
  'Divine Intel': 'Divine Intel',
  'Expedition Intel': 'Lifesprings',
} satisfies Record<RegionalIntelItemEntry['kind'], string>;
const DEFAULT_INTEL_FILTERS = { query: '', region: 'All', group: 'All' };
const DEFAULT_JOB_FILTERS = { query: '', region: 'All', companion: 'All' };

const REGION_COLUMNS = ([
  { key: 'totalWorldIntel', label: 'World Intel' },
  { key: 'chocoboIntel', label: 'Chocobo Intel' },
  { key: 'towers', label: 'Towers' },
  { key: 'fiendIntel', label: 'Fiend Intel' },
  { key: 'divineIntel', label: 'Divine Intel' },
  { key: 'lifesprings', label: 'Lifesprings' },
  { key: 'excavations', label: 'Excavations' },
  { key: 'classifiedIntel', label: 'Classified Intel' },
  { key: 'moogles', label: 'Moogle Intel' },
  { key: 'protorelics', label: 'Protorelics' },
  { key: 'chocoboStops', label: 'Chocobo Stops' },
  { key: 'caches', label: 'Caches' },
  { key: 'partyExp', label: 'Party EXP' },
] as const).map((column) => ({
  ...column,
  total: REGION_INTEL_SUMMARIES.reduce((sum, row) => sum + row[column.key], 0),
}));

type IntelCatalog = {
  regional: RegionalIntelItemEntry;
  proto: ProtorelicEntry;
  exc: ExcavationEntry;
  mog: MoogleEmporiumEntry;
  cls: ClassifiedIntelEntry;
};
type IndexedIntel = {
  [K in IntelGroup]: { group: K; entry: IntelCatalog[K] };
}[IntelGroup] & { title: string; haystack: string };

function indexIntel<K extends IntelGroup>(
  group: K,
  entry: IntelCatalog[K],
  title: string,
  details: string,
  spoilerSafe: boolean,
) {
  return {
    group,
    entry,
    title,
    haystack: foldSearch(`${entry.id} ${entry.region} ${title} ${cleanSpoilerText(details, spoilerSafe)}`),
  };
}

function buildIntelIndex(spoilerSafe: boolean): IndexedIntel[] {
  return [
    ...REGIONAL_INTEL_ITEMS.map((entry) => indexIntel(
      'regional', entry, cleanSpoilerText(entry.name, spoilerSafe),
      `${entry.kind} ${REGIONAL_INTEL_LABELS[entry.kind]} ${entry.chapter} ${entry.details}`, spoilerSafe,
    )),
    ...PROTORELICS.map((entry) => indexIntel(
      'proto', entry, safeTitle(entry.name, entry.spoilerSafeName, spoilerSafe),
      `${entry.unlockChapter} ${entry.mechanic} ${entry.reward} ${entry.notes ?? ''} ${entry.replayNotes ?? ''}`, spoilerSafe,
    )),
    ...EXCAVATIONS.map((entry) => indexIntel(
      'exc', entry, cleanSpoilerText(entry.name, spoilerSafe),
      `${entry.lifespringRequirement} ${entry.chips.join(' ')}`, spoilerSafe,
    )),
    ...MOOGLE_EMPORIUMS.map((entry) => indexIntel(
      'mog', entry, cleanSpoilerText(entry.intelName, spoilerSafe),
      `Rank ${entry.rank} ${entry.unlockChapter} ${entry.keyStock}`, spoilerSafe,
    )),
    ...CLASSIFIED_INTEL.map((entry) => indexIntel(
      'cls', entry, cleanSpoilerText(entry.bossName, spoilerSafe),
      `${entry.unlockRequirement} ${entry.normalDrop} ${entry.hardModeManuscript} ${entry.tactics}`, spoilerSafe,
    )),
  ];
}

function regionalLimitCovering(anchor: string, checkedForHide: Record<string, true> | null): number {
  let visibleBefore = 0;
  for (const { id } of REGIONAL_INTEL_ITEMS) {
    if (id === anchor) return (Math.floor(visibleBefore / PAGE_SIZE) + 1) * PAGE_SIZE;
    if (!checkedForHide?.[id]) visibleBefore += 1;
  }
  return PAGE_SIZE;
}

const RegionMatrix = memo(function RegionMatrix() {
  return (
    <section className="atlas-card space-y-3 p-4 sm:p-5">
      <h2 id="world-region-matrix" className="font-atlas text-lg font-bold">
        169 World Intel Sites by Region
      </h2>
      <div role="region" aria-labelledby="world-region-matrix" tabIndex={0} className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[var(--bg-inset)] text-[var(--text-secondary)]">
            <tr>
              <th scope="col" className="px-3 py-2">Region</th>
              {REGION_COLUMNS.map(({ key, label }) => (
                <th key={key} scope="col" className="px-2 py-2 text-right">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {REGION_INTEL_SUMMARIES.map((row) => (
              <tr key={row.region} data-region={row.region}>
                <th scope="row" className="min-w-32 border-l-4 border-l-[var(--survey-ribbon,var(--accent-emerald))] px-3 py-2 font-semibold">
                  {row.region}
                  <span className="block font-mono font-normal text-[var(--text-muted)]">{row.unlockChapter}</span>
                </th>
                {REGION_COLUMNS.map(({ key }) => (
                  <td key={key} className="px-2 py-2 text-right font-mono tabular-nums">{row[key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot className="bg-[var(--accent-ocean-soft)] font-bold text-[var(--accent-ocean-strong)]">
            <tr>
              <th scope="row" className="px-3 py-2">Gaia total</th>
              {REGION_COLUMNS.map(({ key, total }) => (
                <td key={key} className="px-2 py-2 text-right font-mono tabular-nums">
                  {total.toLocaleString()}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
});

const IntelDossier = memo(function IntelDossier({
  item,
  spoilerSafe,
}: {
  item: IndexedIntel;
  spoilerSafe: boolean;
}) {
  switch (item.group) {
    case 'regional':
      return <RegionalIntelDossierBody entry={item.entry} spoilerSafe={spoilerSafe} />;
    case 'proto':
      return <ProtorelicDossierBody proto={item.entry} spoilerSafe={spoilerSafe} />;
    case 'exc':
      return (
        <div className="space-y-2 text-xs text-[var(--text-secondary)]">
          <p>{item.entry.region} · Unlock: {item.entry.lifespringRequirement}</p>
          <ul aria-label="Transmuter Chips" className="flex flex-wrap gap-1.5">
            {item.entry.chips.map((chip) => (
              <li key={chip} className="atlas-badge-emerald rounded-md px-2 py-0.5">
                <SpoilerText text={chip} spoilerSafe={spoilerSafe} />
              </li>
            ))}
          </ul>
        </div>
      );
    case 'mog':
      return (
        <div className="space-y-2 text-xs text-[var(--text-secondary)]">
          <p>{item.entry.region} · {item.entry.unlockChapter} · Rank {item.entry.rank}</p>
          <p><strong>Key stock:</strong> <SpoilerText text={item.entry.keyStock} spoilerSafe={spoilerSafe} /></p>
        </div>
      );
    case 'cls':
      return (
        <div className="space-y-2 text-xs text-[var(--text-secondary)]">
          <p>{item.entry.region} · Unlock: {item.entry.unlockRequirement}</p>
          <p><strong>Normal drop:</strong> <SpoilerText text={item.entry.normalDrop} spoilerSafe={spoilerSafe} /></p>
          <p><strong>Hard Mode manuscript:</strong> <SpoilerText text={item.entry.hardModeManuscript} spoilerSafe={spoilerSafe} /></p>
          <p className="atlas-callout-crimson p-2.5 text-[var(--text-primary)]">
            <strong>Tactics:</strong> <SpoilerText text={item.entry.tactics} spoilerSafe={spoilerSafe} allowReveal />
          </p>
        </div>
      );
  }
});

function TrackedCard({ id, label, heading, checked, onToggle, children, action = 'complete', region, survey }: {
  id: string;
  label: string;
  heading: ReactNode;
  checked: boolean;
  onToggle: (id: string) => void;
  children: ReactNode;
  action?: 'complete' | 'seen';
  region?: string;
  survey?: 'ocean' | 'gold' | 'violet' | 'crimson';
}) {
  const handleCheck = useCallback(() => onToggle(id), [id, onToggle]);

  return (
    <article
      id={id}
      tabIndex={-1}
      data-region={region}
      data-survey={survey}
      className="atlas-card flex items-start gap-2 p-3.5"
    >
      <AtlasCheckbox checked={checked} onChange={handleCheck} ariaLabel={`Mark ${label} ${action}`} />
      <div className="min-w-0 flex-1 space-y-2">
        <h3 className="font-atlas text-sm font-bold">{heading}</h3>
        {children}
      </div>
    </article>
  );
}

const IntelCard = memo(function IntelCard({
  item,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  item: IndexedIntel;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const heading = item.group === 'proto' || item.group === 'regional' ? (
    <SpoilerRevealTitle
      safeText={item.group === 'proto' ? item.entry.spoilerSafeName : undefined}
      realText={item.entry.name}
      spoilerSafe={spoilerSafe}
    />
  ) : item.title;
  return (
    <TrackedCard
      id={item.entry.id}
      label={item.title}
      heading={heading}
      checked={checked}
      onToggle={toggleChecked}
      region={item.entry.region}
    >
      <IntelDossier item={item} spoilerSafe={spoilerSafe} />
    </TrackedCard>
  );
});

const DateCompanionCard = memo(function DateCompanionCard({
  date,
  checked,
  spoilerSafe,
  toggleChecked,
}: {
  date: DateCompanionEntry;
  checked: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  const name = safeTitle(date.companion, date.spoilerSafeName, spoilerSafe);
  return (
    <TrackedCard
      id={date.id}
      label={`Chapter 12 date with ${name}`}
      action="seen"
      checked={checked}
      onToggle={toggleChecked}
      survey="violet"
      heading={<SpoilerRevealTitle safeText={date.spoilerSafeName} realText={date.companion} spoilerSafe={spoilerSafe} />}
    >
      <DateCompanionDossierBody date={date} spoilerSafe={spoilerSafe} />
    </TrackedCard>
  );
});

const OddJobCard = memo(function OddJobCard({
  job,
  title,
  checked,
  perfect,
  spoilerSafe,
  toggleChecked,
}: {
  job: OddJobEntry;
  title: string;
  checked: boolean;
  perfect: boolean;
  spoilerSafe: boolean;
  toggleChecked: (id: string) => void;
}) {
  return (
    <TrackedCard
      id={job.id}
      label={title}
      heading={title}
      checked={checked}
      onToggle={toggleChecked}
      region={job.region}
    >
      <OddJobDossierBody job={job} spoilerSafe={spoilerSafe} />
      <label className="flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold">
        <AtlasCheckbox checked={perfect} onChange={() => toggleChecked(getPerfectJobId(job.id))}
          ariaLabel={`Gold Star earned: ${title}`} />
        Gold Star earned
      </label>
    </TrackedCard>
  );
});

const { chapter8Date, chapter12Date, lovelessPlay, extraSettingsPostgame } = DATE_AND_LOVELESS_RULES;
const DATE_GUIDES = [
  {
    id: 'chapter-8-date', title: 'Chapter 8 Gold Saucer Date',
    facts: [['When it starts', chapter8Date.trigger], ['Eligible partners', chapter8Date.eligiblePartners], ['Solo outing', chapter8Date.soloFallback]],
  },
  {
    id: 'chapter-12-date', title: 'Chapter 12 Skywheel Date',
    facts: [
      ['When your date is decided', chapter12Date.lockInPoint], ['Eligible partners', chapter12Date.eligiblePartners],
      ['If no one reaches about 44%', chapter12Date.lowAffinityFallback], ['Intimate ending at roughly 75–80% or higher', chapter12Date.intimateThreshold],
      ['Chapter 14 effect', chapter12Date.chapter14Impact],
    ],
  },
  {
    id: 'loveless', title: <><em>Loveless</em> — S-Rank with All Three Heroines</>,
    facts: [['Cast', lovelessPlay.castRoles], ['Act 3 choice', lovelessPlay.soulmateChoiceNote], ['Critically Acclaimed', lovelessPlay.trophyRequirement], ['7-Star Hotel', lovelessPlay.troveRequirement]],
  },
  {
    id: 'postgame-extra-settings', title: 'Postgame Extra Settings',
    facts: [
      ['How to unlock', extraSettingsPostgame.unlockCondition], ['Choose your date partner', extraSettingsPostgame.companionSelectRule],
      ['Standard or Intimate ending', extraSettingsPostgame.conclusionToggle],
    ],
  },
] as const;

const SYNERGY_STEPS = [
  { id: 'counterfire', label: 'Land Counterfire against an incoming projectile' },
  { id: 'skills', label: 'Use the other Synergy Skills for this pair at least once' },
  { id: 'abilities', label: 'Use both Synergy Abilities for this pair at least once' },
] as const;
const controlLabel = 'grid min-w-0 gap-1 text-xs font-semibold text-[var(--text-secondary)]';
const control = 'atlas-control w-full px-3 text-sm';

function getWorldTab(anchor: string): WorldTab {
  const panel = WORLD_TAB_IDS.find((tab) => anchor === `world-panel-${tab}`);
  if (panel) return panel;
  if (anchor.startsWith('job-')) return 'jobs';
  if (anchor.startsWith('stop-') || anchor.startsWith('cache-')) return 'explore';
  if (anchor.startsWith('date-') || DATE_GUIDES.some(({ id }) => id === anchor) || anchor === 'dates' || anchor === 'affinity' || anchor.startsWith('aff-')) return 'dates';
  return anchor === 'unlocks' ? 'unlocks' : 'regions';
}

export function WorldIntelAndJobsView({ pendingNav, onConsumeNav }: {
  pendingNav: NavigationRequest | null;
  onConsumeNav: () => void;
}) {
  const { state, toggleChecked, setHideCompleted, toggleScope, updatePreferences } = useGuideProgress();
  const { spoilerSafe, hideCompleted, activeScopes } = state.preferences;
  const [activeTab, setActiveTab] = useState<WorldTab>('regions');
  const [intelFilters, setIntelFilters] = useState(DEFAULT_INTEL_FILTERS);
  const [regionalLimit, setRegionalLimit] = useState(PAGE_SIZE);
  const [exploreRegion, setExploreRegion] = useState(REGIONS[0]!);
  const [jobFilters, setJobFilters] = useState(DEFAULT_JOB_FILTERS);
  const [forcedVisibleId, setForcedVisibleId] = useState<string | null>(null);
  const hideExploreBtnRef = useRef<HTMLButtonElement | null>(null);
  const [pillar, setPillar] = useState(AFFINITY_PILLARS[0]!);
  const [synergyChecks, setSynergyChecks] = useState<Record<string, boolean>>({});
  const checkedForHide = hideCompleted ? state.checked : null;
  const checkedForHideRef = useRef(checkedForHide);

  useEffect(() => {
    checkedForHideRef.current = checkedForHide;
  }, [checkedForHide]);

  const summary = useMemo(
    () => getProgressSummary(state.checked, state.preferences.platform),
    [state.checked, state.preferences.platform],
  );
  const { worldIntelDone, worldIntelTotal, datesDone, datesTotal } = summary;
  const intelPct = calcProgressPercent(worldIntelDone, worldIntelTotal);
  const jobsPct = calcProgressPercent(summary.jobsDone, summary.jobsTotal);

  const intelIndex = useMemo(() => buildIntelIndex(spoilerSafe), [spoilerSafe]);
  const jobIndex = useMemo(() => ODD_JOBS.map((job) => {
    const title = cleanSpoilerText(job.name, spoilerSafe);
    const details = cleanSpoilerText(`${job.client} ${job.normalReward} ${job.hardModeManuscript ?? ''} ${job.goldStarTip}`, spoilerSafe);
    return { job, title, haystack: foldSearch(`${job.id} ${title} ${job.region} Chapter ${job.chapter} ${job.affinityCompanion} ${details}`) };
  }), [spoilerSafe]);

  const matchingIntel = useMemo(() => {
    if (intelFilters === DEFAULT_INTEL_FILTERS) return intelIndex;
    const tokens = tokenizeQuery(intelFilters.query);
    return intelIndex.filter(({ entry, group, haystack }) => (
      (intelFilters.region === 'All' || entry.region === intelFilters.region) &&
      (intelFilters.group === 'All' || group === intelFilters.group || (group === 'regional' && entry.kind === intelFilters.group)) &&
      matchesFoldedTokens(haystack, tokens)
    ));
  }, [intelFilters, intelIndex]);

  const matchingJobs = useMemo(() => {
    const tokens = tokenizeQuery(jobFilters.query);
    return jobIndex.filter(({ job, haystack }) => job.id === forcedVisibleId || (
      (matchesScope(job.scopes, activeScopes) || !state.checked[job.id] || !state.checked[getPerfectJobId(job.id)]) &&
      (jobFilters.region === 'All' || job.region === jobFilters.region) &&
      (jobFilters.companion === 'All' || job.affinityCompanion === jobFilters.companion) &&
      matchesFoldedTokens(haystack, tokens)
    ));
  }, [activeScopes, forcedVisibleId, jobFilters, jobIndex, state.checked]);

  const visibleIntel = useMemo(() => {
    const groups: Record<IntelGroup, IndexedIntel[]> = { regional: [], proto: [], exc: [], mog: [], cls: [] };
    for (const item of matchingIntel) {
      if (!checkedForHide?.[item.entry.id] || item.entry.id === forcedVisibleId) groups[item.group].push(item);
    }
    return groups;
  }, [checkedForHide, forcedVisibleId, matchingIntel]);
  const regionalCount = visibleIntel.regional.length;
  const pagedRegional = useMemo(() => regionalCount > regionalLimit
    ? visibleIntel.regional.slice(0, regionalLimit)
    : visibleIntel.regional,
  [visibleIntel.regional, regionalCount, regionalLimit]);
  const visibleJobs = useMemo(() => checkedForHide
    ? matchingJobs.filter(({ job }) => job.id === forcedVisibleId || !checkedForHide[job.id] || !checkedForHide[getPerfectJobId(job.id)])
    : matchingJobs,
  [checkedForHide, forcedVisibleId, matchingJobs]);
  const explorationSites = useMemo(() => EXPLORATION_SITES.filter((site) => (
    site.region === exploreRegion && (!checkedForHide?.[site.id] || site.id === forcedVisibleId)
  )), [exploreRegion, checkedForHide, forcedVisibleId]);

  const handleToggleExplorationSite = useCallback((siteId: string) => {
    const willHide = hideCompleted && !state.checked[siteId] && siteId !== forcedVisibleId;
    let fallbackFocusId: string | null = null;
    if (willHide) {
      const idx = explorationSites.findIndex((site) => site.id === siteId);
      const nextSite = idx >= 0 ? (explorationSites[idx + 1] ?? explorationSites[idx - 1]) : undefined;
      fallbackFocusId = nextSite ? `${nextSite.id}-check` : null;
    }
    toggleChecked(siteId);
    if (willHide) {
      if (fallbackFocusId) {
        scheduleAnchorFocus(fallbackFocusId, () => {}, {
          onFallback: () => hideExploreBtnRef.current?.focus(),
        });
      } else {
        requestAnimationFrame(() => hideExploreBtnRef.current?.focus());
      }
    }
  }, [explorationSites, forcedVisibleId, hideCompleted, state.checked, toggleChecked]);

  const companionJobs = useMemo(
    () => jobIndex.filter(({ job }) => job.affinityCompanion === pillar.companion),
    [jobIndex, pillar.companion],
  );
  const companionDone = companionJobs.reduce((done, { job }) => done + Number(Boolean(state.checked[job.id])), 0);

  useEffect(() => {
    if (pendingNav?.view !== 'world') return;
    const anchor = pendingNav.anchorId;
    if (!anchor) {
      onConsumeNav();
      return;
    }
    const tab = getWorldTab(anchor);
    setActiveTab(tab);
    if (tab === 'regions') {
      setIntelFilters(DEFAULT_INTEL_FILTERS);
      setRegionalLimit(regionalLimitCovering(anchor, checkedForHideRef.current));
    }
    if (tab === 'jobs') setJobFilters(DEFAULT_JOB_FILTERS);
    if (tab === 'explore') {
      const site = EXPLORATION_SITES.find(({ id }) => id === anchor);
      if (site) setExploreRegion(site.region);
    }
    if (tab === 'dates') {
      const companion = AFFINITY_PILLARS.find(({ id }) => id === anchor);
      if (companion) setPillar(companion);
    }
    setForcedVisibleId(tab === 'regions' || tab === 'jobs' || tab === 'explore' ? anchor : null);
    return scheduleAnchorFocus(anchor, onConsumeNav, { fallbackId: `world-panel-${tab}` });
  }, [onConsumeNav, pendingNav]);

  function changeIntelFilters(patch: Partial<typeof DEFAULT_INTEL_FILTERS>) {
    setIntelFilters((current) => ({ ...current, ...patch }));
    setRegionalLimit(PAGE_SIZE);
    setForcedVisibleId(null);
  }
  function changeJobFilters(patch: Partial<typeof DEFAULT_JOB_FILTERS>) {
    setJobFilters((current) => ({ ...current, ...patch }));
    setForcedVisibleId(null);
  }
  function toggleHide() {
    setForcedVisibleId(null);
    if (activeTab === 'regions') setRegionalLimit(PAGE_SIZE);
    setHideCompleted(!hideCompleted);
  }

  const noteKey = activeTab === 'dates' ? 'affinity-date-notes' : 'world-intel-notes';

  return (
    <div className="space-y-5">
      <header data-survey="ocean" className="atlas-card atlas-titleplate p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2">
            <p className="inline-flex flex-wrap items-center gap-2 font-mono text-xs font-medium">
              <span className="rebirth-ribbon font-bold">
                <RemnawaveTowerIcon className="h-3.5 w-3.5 shrink-0" />
                <span>A2 · Folio 02</span>
              </span>
              <span className="atlas-panel-label">Regional Cartography, Odd Jobs &amp; Relationships</span>
              <span className="atlas-stamp atlas-badge-emerald px-2 py-0.5 normal-case tracking-normal">
                <RemnawaveTowerIcon className="h-3.5 w-3.5 shrink-0" />
                <span>Chadley World Intel</span>
              </span>
            </p>
            <h1 className="font-atlas text-2xl font-extrabold tracking-tight sm:text-3xl">World Intel, Jobs &amp; Dates</h1>
            <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
              Track all {worldIntelTotal} World Intel sites across Gaia, complete 36 Odd Jobs, and plan your Chapter 12 dates.
            </p>
          </div>
          <div className="grid shrink-0 grid-cols-2 gap-2.5 lg:w-96">
            <div className="atlas-inset p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-secondary)]">World Intel</span>
                <span className="font-mono font-medium text-[var(--accent-ocean-strong)]">
                  {worldIntelDone}/{worldIntelTotal}
                </span>
              </div>
              <SurveyMeterSvg
                value={worldIntelDone}
                max={worldIntelTotal}
                tone="ocean"
                ariaLabel={`World Intel sites completed: ${worldIntelDone} of ${worldIntelTotal}`}
                className="mt-1.5"
              />
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">{intelPct}% · {worldIntelTotal} tracked sites</p>
            </div>
            <div className="atlas-inset p-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[var(--text-secondary)]">Odd Jobs</span>
                <span className="font-mono font-medium text-[var(--accent-emerald-strong)]">
                  {summary.jobsDone}/{summary.jobsTotal}
                </span>
              </div>
              <SurveyMeterSvg
                value={summary.jobsDone}
                max={summary.jobsTotal}
                tone="emerald"
                ariaLabel={`Odd Jobs completed: ${summary.jobsDone} of ${summary.jobsTotal}`}
                className="mt-1.5"
              />
              <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                {jobsPct}% · {(summary.jobsDone * 10).toLocaleString()} / 360 Party EXP
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="atlas-card overflow-x-auto p-2 sm:p-3"><GaiaWorldIntelSvg /></div>

      <div
        role="tablist"
        aria-label="World Intel, Odd Jobs and dates"
        onKeyDown={(event) => handleTabListKeyDown(event, WORLD_TAB_IDS, activeTab, setActiveTab, 'world')}
        className="atlas-card flex flex-wrap gap-2 p-2"
      >
        {WORLD_TABS.map(({ id, label }) => {
          const selected = activeTab === id;
          return (
            <button key={id} id={`world-tab-${id}`} role="tab" type="button" aria-selected={selected}
              aria-controls={selected ? `world-panel-${id}` : undefined} tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(id)}
              className={`atlas-touch px-4 py-2 text-sm font-semibold ${selected ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
              {label}
            </button>
          );
        })}
      </div>

      <div id={`world-panel-${activeTab}`} role="tabpanel" aria-labelledby={`world-tab-${activeTab}`}
        tabIndex={activeTab === 'unlocks' || activeTab === 'dates' ? 0 : -1} className="space-y-4">
        {activeTab === 'regions' && (
          <>
            <RegionMatrix />
            <section className="atlas-card space-y-3 p-4">
              <h2 className="font-atlas text-lg font-bold">Regional Checklists</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={controlLabel}>
                  <span>Search World Intel</span>
                  <input type="search" className={control} value={intelFilters.query} placeholder="Site, reward, or Transmuter Chip"
                    onChange={(event) => changeIntelFilters({ query: event.target.value })} />
                </label>
                <label className={controlLabel}>
                  <span>Region</span>
                  <select className={control} value={intelFilters.region} onChange={(event) => changeIntelFilters({ region: event.target.value })}>
                    <option value="All">All regions</option>
                    {REGIONS.map((region) => <option key={region}>{region}</option>)}
                  </select>
                </label>
                <label className={controlLabel}>
                  <span>Intel type</span>
                  <select className={control} value={intelFilters.group} onChange={(event) => changeIntelFilters({ group: event.target.value })}>
                    <option value="All">All intel types</option>
                    {INTEL_GROUPS.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                    {Object.entries(REGIONAL_INTEL_LABELS).map(([kind, label]) => (
                      <option key={kind} value={kind}>{label}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="button" aria-pressed={hideCompleted} onClick={toggleHide}
                className={`atlas-touch px-3 py-2 text-xs font-semibold ${hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                Hide Completed
              </button>
            </section>
            {INTEL_GROUPS.every(({ id }) => visibleIntel[id].length === 0) && (
              <p role="status" className="atlas-callout-gold p-3 text-sm">No sites match. Try another filter or show completed sites.</p>
            )}
            {INTEL_GROUPS.map(({ id, title }) => {
              const items = id === 'regional' ? pagedRegional : visibleIntel[id];
              if (items.length === 0) return null;
              return (
                <section key={id} className="space-y-2.5">
                  <h2 className="font-atlas text-lg font-bold">{title}</h2>
                  {id === 'regional' && (
                    <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
                      Showing {items.length} of {regionalCount} matching regional sites
                    </p>
                  )}
                  <div className="grid gap-3 md:grid-cols-2">
                    {items.map((item) => (
                      <IntelCard
                        key={item.entry.id}
                        item={item}
                        checked={Boolean(state.checked[item.entry.id])}
                        spoilerSafe={spoilerSafe}
                        toggleChecked={toggleChecked}
                      />
                    ))}
                  </div>
                  {id === 'regional' && items.length < regionalCount && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextFirstId = visibleIntel.regional[items.length]?.entry.id;
                        setRegionalLimit(regionalLimit + PAGE_SIZE);
                        if (nextFirstId) {
                          scheduleAnchorFocus(nextFirstId, () => {});
                        }
                      }}
                      className="atlas-btn-primary atlas-touch w-full px-4 py-2 text-sm sm:w-auto"
                    >
                      Load {Math.min(PAGE_SIZE, regionalCount - items.length)} more regional sites
                    </button>
                  )}
                </section>
              );
            })}
          </>
        )}

        {activeTab === 'explore' && (
          <section className="atlas-card space-y-3 p-4">
            <h2 className="font-atlas text-lg font-bold">Chocobo Stops &amp; Treasure Caches</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Raise each stop’s fallen sign to unlock fast travel and earn a Golden Plume. Open every chest in a cache before marking it complete.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <label className={controlLabel}>
                <span>Exploration region</span>
                <select className={control} value={exploreRegion} onChange={({ target }) => {
                  const region = REGIONS.find((entry) => entry === target.value);
                  if (region) setExploreRegion(region);
                  setForcedVisibleId(null);
                }}>
                  {REGIONS.map((region) => <option key={region}>{region}</option>)}
                </select>
              </label>
              <button ref={hideExploreBtnRef} type="button" aria-pressed={hideCompleted} onClick={toggleHide}
                className={`atlas-touch px-3 py-2 text-xs font-semibold ${hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                Hide Completed
              </button>
            </div>
            <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
              Stops {summary.chocoboStopsDone}/{ALL_CHOCOBO_STOP_IDS.length} · Caches {summary.cachesDone}/{ALL_CACHE_IDS.length}
            </p>
            {explorationSites.length ? (
              <ExplorationSiteList sites={explorationSites} checked={state.checked} toggleChecked={handleToggleExplorationSite} spoilerSafe={spoilerSafe} />
            ) : <p className="text-sm">No unfinished stops or caches in this region.</p>}
          </section>
        )}

        {activeTab === 'jobs' && (
          <>
            <section className="atlas-card space-y-3 p-4">
              <h2 className="font-atlas text-lg font-bold">All 36 Odd Jobs</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Each job awards 10 Party EXP. Check a Gold Star separately from the standard clear when the Quests menu shows it. Check the Hard Mode reward before replaying a job.
              </p>
              <ScopeFilterBar activeScopes={activeScopes} compact
                onToggleScope={(scope) => { setForcedVisibleId(null); toggleScope(scope); }}
                onResetScopes={() => { setForcedVisibleId(null); updatePreferences({ activeScopes: [...ALL_SCOPES] }); }} />
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={controlLabel}>
                  <span>Search Odd Jobs</span>
                  <input type="search" className={control} value={jobFilters.query} placeholder="Job, client, or reward"
                    onChange={(event) => changeJobFilters({ query: event.target.value })} />
                </label>
                <label className={controlLabel}>
                  <span>Region</span>
                  <select className={control} value={jobFilters.region} onChange={(event) => changeJobFilters({ region: event.target.value })}>
                    <option value="All">All regions</option>
                    {JOB_REGIONS.map((region) => <option key={region}>{region}</option>)}
                  </select>
                </label>
                <label className={controlLabel}>
                  <span>Companion affinity</span>
                  <select className={control} value={jobFilters.companion} onChange={(event) => changeJobFilters({ companion: event.target.value })}>
                    <option value="All">All companions</option>
                    {JOB_COMPANIONS.map((companion) => <option key={companion}>{companion}</option>)}
                  </select>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" aria-pressed={hideCompleted} onClick={toggleHide}
                  className={`atlas-touch px-3 py-2 text-xs font-semibold ${hideCompleted ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                  Hide Completed
                </button>
                <p role="status" className="font-mono text-xs text-[var(--text-secondary)]">
                  Showing {visibleJobs.length} of {ODD_JOBS.length} jobs · Gold Stars {summary.perfectJobsDone}/{ODD_JOBS.length}
                </p>
              </div>
            </section>
            {visibleJobs.length === 0 ? (
              <p className="atlas-callout-gold p-3 text-sm">No jobs match. Try another filter or show completed jobs.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {visibleJobs.map(({ job, title }) => (
                  <OddJobCard
                    key={job.id}
                    job={job}
                    title={title}
                    checked={Boolean(state.checked[job.id])}
                    perfect={Boolean(state.checked[getPerfectJobId(job.id)])}
                    spoilerSafe={spoilerSafe}
                    toggleChecked={toggleChecked}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'dates' && (
          <>
            <section id="dates" tabIndex={-1} className="atlas-card space-y-3 p-4 sm:p-5">
              <h2 className="font-atlas text-lg font-bold">Relationship &amp; Gold Saucer Date Planner</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                <SpoilerText text={DATE_AND_LOVELESS_RULES.overview} spoilerSafe={spoilerSafe} />
              </p>
              <div className="atlas-callout-crimson space-y-2 p-3 text-sm">
                <p><strong>Chapter 6, Yuffie:</strong> “Beat it.” → “Kinda.” → “Hardly.” → “...You can come with.”</p>
                <p><strong>Chapter 10, River of Lights:</strong> Talk to Aerith last. Her conversation ends the festival scene.</p>
              </div>
            </section>

            <section aria-labelledby="chapter-12-dates-heading" className="space-y-3">
              <div className="atlas-card space-y-2 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 id="chapter-12-dates-heading" className="font-atlas text-lg font-bold">Chapter 12 Date Checklist</h2>
                  <p role="status" className="atlas-badge-violet rounded-md px-2.5 py-0.5 font-mono text-xs font-bold">
                    {datesDone} / {datesTotal} seen
                  </p>
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Check off each outing you’ve seen. After clearing the story, use Extra Settings and Chapter Select to see the others.
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {CH12_DATE_COMPANIONS.map((date) => (
                  <DateCompanionCard key={date.id} date={date} checked={Boolean(state.checked[date.id])}
                    spoilerSafe={spoilerSafe} toggleChecked={toggleChecked} />
                ))}
              </div>
            </section>

            <section id="affinity" tabIndex={-1} className="atlas-card space-y-3 p-4 sm:p-5">
              <h2 className="font-atlas text-lg font-bold">Plan a Companion’s Affinity</h2>
              <div role="group" aria-label="Choose a companion" className="flex flex-wrap gap-2">
                {AFFINITY_PILLARS.map((option) => (
                  <button key={option.id} id={option.id} type="button" tabIndex={0} aria-pressed={option === pillar}
                    onClick={() => setPillar(option)}
                    className={`atlas-touch px-3 py-2 text-xs font-semibold ${option === pillar ? 'atlas-btn-active' : 'atlas-btn-ghost'}`}>
                    {option.companion}
                  </button>
                ))}
              </div>
              <div className="grid gap-3 text-sm md:grid-cols-2">
                <dl className="atlas-callout-ocean space-y-2 p-3 text-[var(--text-secondary)]">
                  <div>
                    <dt className="font-bold text-[var(--accent-ocean-strong)]">Chapter 6 beachwear and choices</dt>
                    <dd><SpoilerText text={pillar.ch6BeachwearMatch.replaceAll('<->', '↔').replaceAll(' -> ', ' → ')} spoilerSafe={spoilerSafe} /></dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[var(--accent-ocean-strong)]">Story events that boost affinity</dt>
                    <dd><SpoilerText text={pillar.keyStoryBoosts} spoilerSafe={spoilerSafe} /></dd>
                  </div>
                  <div>
                    <dt className="font-bold text-[var(--accent-ocean-strong)]">Dialogue and timing</dt>
                    <dd><SpoilerText text={pillar.dialogueWarning} spoilerSafe={spoilerSafe} /></dd>
                  </div>
                </dl>
                <section className="atlas-callout-violet p-3">
                  <h3 className="font-atlas font-bold text-[var(--accent-violet-strong)]">Synergy Skills &amp; Abilities Checklist</h3>
                  <p className="mt-1 text-[var(--text-secondary)]"><SpoilerText text={pillar.synergyMoves} spoilerSafe={spoilerSafe} /></p>
                  <ul className="mt-1 space-y-1">
                    {SYNERGY_STEPS.map(({ id, label }) => {
                      const checkId = `${pillar.id}-${id}`;
                      return (
                        <li key={checkId} className="flex items-center gap-1">
                          <AtlasCheckbox id={checkId} checked={Boolean(synergyChecks[checkId])} ariaLabel={label}
                            onChange={() => setSynergyChecks((previous) => ({ ...previous, [checkId]: !previous[checkId] }))} />
                          <label htmlFor={checkId}>{label}</label>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-xs text-[var(--text-secondary)]">Activating Counterfire without a hit does not count. These three reminders reset when you leave the atlas view.</p>
                </section>
              </div>
              <h3 className="font-atlas font-bold">{pillar.companion}’s Odd Jobs</h3>
              <p role="status" className="font-mono text-xs text-[var(--accent-violet-strong)]">
                {companionDone} of {companionJobs.length} complete
              </p>
              <SurveyMeterSvg
                value={companionDone}
                max={pillar.oddJobCount}
                tone="violet"
                ariaLabel={`${pillar.companion}’s Odd Jobs completed`}
              />
              <ul className="grid gap-2 md:grid-cols-2">
                {companionJobs.map(({ job, title }) => (
                  <li key={job.id} className="atlas-inset flex items-center gap-2 p-2 text-sm">
                    <AtlasCheckbox id={`date-${job.id}`} checked={Boolean(state.checked[job.id])}
                      ariaLabel={`Mark ${title} complete`} onChange={() => toggleChecked(job.id)} />
                    <label htmlFor={`date-${job.id}`} className="min-w-0">
                      <span className="block font-semibold">{title}</span>
                      <span className="text-xs text-[var(--text-secondary)]">{job.region} · Chapter {job.chapter}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </section>

            <div className="grid gap-3 md:grid-cols-2">
              {DATE_GUIDES.map(({ id, title, facts }) => (
                <article key={id} id={id} tabIndex={-1} className="atlas-card space-y-2 p-4">
                  <h2 className="font-atlas text-base font-bold text-[var(--accent-violet-strong)]">{title}</h2>
                  <dl className="space-y-2 text-sm">
                    {facts.map(([label, text]) => (
                      <div key={label}>
                        <dt className="font-semibold">{label}</dt>
                        <dd className="text-[var(--text-secondary)]"><SpoilerText text={text} spoilerSafe={spoilerSafe} allowReveal /></dd>
                      </div>
                    ))}
                  </dl>
                  {id === 'postgame-extra-settings' && (
                    <ul className="list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
                      {extraSettingsPostgame.additionalToggles.map((setting) => (
                        <li key={setting}><SpoilerText text={setting} spoilerSafe={spoilerSafe} /></li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </>
        )}

        {activeTab === 'unlocks' && (
          <section id="unlocks" tabIndex={-1} className="space-y-3">
            <h2 className="font-atlas text-lg font-bold">What Opens in Each Region</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {REGION_INTEL_SUMMARIES.map((row) => (
                <article key={row.region} className="atlas-card space-y-2 p-4">
                  <h3 className="font-atlas font-bold">{row.region}</h3>
                  <span className="atlas-badge-ocean inline-block rounded-md px-2 py-0.5 font-mono text-xs">{row.unlockChapter}</span>
                  {row.divineIntel > 0 && <p className="text-sm">Summon: <SpoilerText text={row.summonName} spoilerSafe={spoilerSafe} /></p>}
                  {row.classifiedIntel > 0 && <p className="text-sm">Classified Intel: <SpoilerText text={row.classifiedBoss} spoilerSafe={spoilerSafe} /></p>}
                  <p className="text-sm text-[var(--text-secondary)]"><SpoilerText text={row.notes} spoilerSafe={spoilerSafe} allowReveal /></p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <ScratchpadBox key={noteKey} noteKey={noteKey}
        label={activeTab === 'dates' ? 'Relationship & Date Planner Notes' : 'World Intel & Odd Jobs Field Notes'}
        placeholder={activeTab === 'dates' ? 'Note your preferred date, beachwear matches, and remaining Loveless runs…' : 'Note missing Chocobo Stops, Caches, and Hard Mode manuscript rewards…'} />
    </div>
  );
}
