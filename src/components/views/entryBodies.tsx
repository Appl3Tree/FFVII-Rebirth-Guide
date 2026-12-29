// Strictly ZERO runtime catalog imports — memoized dossier bodies shared by Walkthrough & Directory views.
import { memo, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  AssessReticleIcon,
  ChadleyVrSimIcon,
  FolioConstellationIcon,
  GaiaHorizonCompassIcon,
  GoldSaucerTroveIcon,
  PianoScoreIcon,
  PlayLogTrophyIcon,
} from '../ui/GameIcons';
import type {
  AchievementEntry,
  ArenaBoutEntry,
  CombatSimEntry,
  DateCompanionEntry,
  EnemyIntelEntry,
  GuideSectionGroup,
  ManuscriptEntry,
  OddJobEntry,
  PianoSongEntry,
  ProtorelicEntry,
  QueensBloodCardEntry,
  RegionalIntelItemEntry,
  TreasureTroveEntry,
  WeaponDetails,
  WeaponEntry,
} from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

const TONE_BADGE_CLASS = {
  emerald: 'atlas-badge-emerald',
  ocean: 'atlas-badge-ocean',
  gold: 'atlas-badge-gold',
  crimson: 'atlas-badge-crimson',
  violet: 'atlas-badge-violet',
} as const;

const TONE_CALLOUT_CLASS = {
  emerald: 'atlas-callout-emerald',
  ocean: 'atlas-callout-ocean',
  gold: 'atlas-callout-gold',
  crimson: 'atlas-callout-crimson',
  violet: 'atlas-callout-violet',
} as const;

const TONE_HEADING_CLASS = {
  emerald: 'text-[var(--accent-emerald-strong)]',
  ocean: 'text-[var(--accent-ocean-strong)]',
  gold: 'text-[var(--accent-gold-strong)]',
  crimson: 'text-[var(--accent-crimson-strong)]',
  violet: 'text-[var(--accent-violet-strong)]',
} as const;

export const StrategyGuideDrawer = memo(function StrategyGuideDrawer({
  guide,
  spoilerSafe,
  defaultOpen = false,
  headingLevel = 'h4',
}: {
  guide: GuideSectionGroup;
  spoilerSafe?: boolean;
  defaultOpen?: boolean;
  headingLevel?: 'h3' | 'h4';
}) {
  const detailsRef = useRef<HTMLDetailsElement | null>(null);
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    if (defaultOpen && detailsRef.current) {
      detailsRef.current.open = true;
    }
  }, [defaultOpen]);

  const tone = guide.tone ?? 'emerald';
  const badgeClass = TONE_BADGE_CLASS[tone];
  const calloutClass = TONE_CALLOUT_CLASS[tone];
  const headingClass = TONE_HEADING_CLASS[tone];
  const HeadingTag = headingLevel;

  return (
    <details
      ref={detailsRef}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      className="atlas-inset group/strategy"
    >
      <summary className="atlas-touch flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 font-atlas text-xs font-bold text-[var(--text-primary)] sm:text-sm [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <SpoilerText text={guide.label} spoilerSafe={spoilerSafe} />
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {guide.badge && (
            <span className={`${badgeClass} rounded px-2 py-0.5 font-mono text-[11px] font-bold`}>
              <SpoilerText text={guide.badge} spoilerSafe={spoilerSafe} />
            </span>
          )}
          <ChevronDown
            className="h-4 w-4 text-[var(--text-secondary)] transition-transform group-open/strategy:rotate-180"
            aria-hidden="true"
          />
        </span>
      </summary>
      {open && (
        <div className="space-y-3 border-t border-[var(--border-subtle)] p-3 text-xs leading-relaxed">
          {guide.sections.map((section) => (
            <div key={section.heading} data-survey={tone} className="atlas-card space-y-2 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <HeadingTag className={`font-atlas text-xs font-bold sm:text-sm ${headingClass}`}>
                  <SpoilerText text={section.heading} spoilerSafe={spoilerSafe} />
                </HeadingTag>
                {section.badge && (
                  <span className={`${badgeClass} rounded px-2 py-0.5 font-mono text-[11px] font-semibold`}>
                    <SpoilerText text={section.badge} spoilerSafe={spoilerSafe} />
                  </span>
                )}
              </div>
              {section.intro && (
                <p className="text-[var(--text-secondary)]">
                  <SpoilerText text={section.intro} spoilerSafe={spoilerSafe} allowReveal />
                </p>
              )}
              {section.rows && section.rows.length > 0 && (
                <dl className="atlas-inset divide-y divide-[var(--border-subtle)]">
                  {section.rows.map((row) => (
                    <div
                      key={row.label}
                      className="grid gap-1 p-2 sm:grid-cols-[minmax(9.5rem,13.5rem)_minmax(0,1fr)] sm:gap-3"
                    >
                      <dt className="font-semibold text-[var(--text-primary)]">
                        <SpoilerText text={row.label} spoilerSafe={spoilerSafe} />
                      </dt>
                      <dd className="text-[var(--text-secondary)]">
                        <SpoilerText text={row.detail} spoilerSafe={spoilerSafe} allowReveal />
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {section.steps && section.steps.length > 0 && (
                <ol className="list-decimal space-y-1.5 pl-5 text-[var(--text-primary)] marker:font-mono marker:font-bold marker:text-[var(--text-secondary)]">
                  {section.steps.map((stepText) => (
                    <li key={stepText}>
                      <SpoilerText text={stepText} spoilerSafe={spoilerSafe} allowReveal />
                    </li>
                  ))}
                </ol>
              )}
              {section.note && (
                <p className={`${calloutClass} p-2.5 font-medium text-[var(--text-primary)]`}>
                  <SpoilerText text={section.note} spoilerSafe={spoilerSafe} allowReveal />
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </details>
  );
});

function DossierDetail({ label, text, spoilerSafe }: {
  label: string;
  text: string;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-0.5">
      <dt className="font-semibold text-[var(--text-primary)]">{label}</dt>
      <dd className="leading-relaxed">
        <SpoilerText text={text} spoilerSafe={spoilerSafe} allowReveal />
      </dd>
    </div>
  );
}

export const WeaponDossierBody = memo(function WeaponDossierBody({
  weapon,
  details,
  spoilerSafe,
  showCharacter = true,
}: {
  weapon: WeaponEntry;
  details: WeaponDetails;
  spoilerSafe?: boolean;
  showCharacter?: boolean;
}) {
  const atbLabel = details.atb === 'all' ? 'All ATB' : details.atb ? `${details.atb} ATB` : undefined;
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        {showCharacter && (
          <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-semibold">{weapon.character}</span>
        )}
        <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-semibold">
          {weapon.ability}{atbLabel ? ` (${atbLabel})` : ''}
        </span>
        <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-mono">{weapon.chapter}</span>
        <span className="atlas-badge-emerald rounded-md px-2 py-0.5 font-mono font-bold">
          Lv. 9 base: {details.attack} ATK / {details.magicAttack} MATK · 6 slots (3 linked) · before weapon skills
        </span>
      </div>
      <dl className="atlas-inset grid gap-x-4 gap-y-2 p-2.5 sm:grid-cols-2">
        <DossierDetail label="What it does" text={details.abilityEffect} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Learn it faster" text={details.proficiency} spoilerSafe={spoilerSafe} />
      </dl>
      <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <DossierDetail label="Where to Find It" text={weapon.acquisition} spoilerSafe={spoilerSafe} />
        <DossierDetail label="If You Miss It" text={weapon.vendorFallbackNote} spoilerSafe={spoilerSafe} />
      </dl>
    </div>
  );
});

export const EnemyIntelDossierBody = memo(function EnemyIntelDossierBody({
  entry,
  spoilerSafe,
}: {
  entry: EnemyIntelEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-stamp atlas-badge-emerald px-2 py-0.5 font-mono font-medium">
          Intel #{String(entry.intelNumber).padStart(3, '0')}
        </span>
        <span data-region={entry.bucket} className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">
          {entry.bucket}
        </span>
        {entry.isBoss && (
          <span className="atlas-badge-crimson rounded-md px-2 py-0.5 font-bold">Boss</span>
        )}
        {entry.vrOnly && (
          <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-bold">VR / Arena Only</span>
        )}
      </div>

      <p className="text-[var(--text-primary)]">
        <GaiaHorizonCompassIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-ocean-strong)]" />
        <span className="font-semibold">Encounters: </span>
        <SpoilerText text={entry.encounterNotes} spoilerSafe={spoilerSafe} allowReveal />
      </p>

      <dl className="atlas-inset grid gap-x-4 gap-y-3 p-3 sm:grid-cols-2">
        <DossierDetail label="Damage Affinities" text={entry.damageAffinities} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Status Immunities" text={entry.statusImmunities} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Assess / Pressure & Stagger" text={entry.pressureAndStagger} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Drops / Steal / Morph" text={entry.dropsStealMorph} spoilerSafe={spoilerSafe} />
      </dl>

      {entry.assessTrapWarning && (
        <div className="atlas-callout-crimson flex items-start gap-2 p-2.5 text-[var(--text-primary)]">
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-crimson-strong)]"
            aria-hidden="true"
          />
          <p className="font-semibold">
            Assess Alert:{' '}
            <SpoilerText text={entry.assessTrapWarning} spoilerSafe={spoilerSafe} />
          </p>
        </div>
      )}

      <div className="atlas-callout-emerald p-2.5 text-[var(--text-primary)]">
        <p className="leading-relaxed">
          <AssessReticleIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-emerald-strong)]" />
          <span className="font-bold text-[var(--accent-emerald-strong)]">Tactical Notes: </span>
          <SpoilerText text={entry.tacticalNotes} spoilerSafe={spoilerSafe} allowReveal />
        </p>
      </div>
    </div>
  );
});

export const OddJobDossierBody = memo(function OddJobDossierBody({
  job,
  spoilerSafe,
}: {
  job: OddJobEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-stamp atlas-badge-emerald px-2 py-0.5 font-mono font-medium">
          Job #{String(job.number).padStart(2, '0')} · Ch. {job.chapter}
        </span>
        <span data-region={job.region} className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">{job.region}</span>
        {job.affinityCompanion !== 'None' && (
          <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-bold">
            Affinity: {job.affinityCompanion}
          </span>
        )}
      </div>
      <dl className="grid gap-1.5 sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-[var(--text-primary)]">Client</dt>
          <dd>{job.client}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[var(--text-primary)]">Normal Reward</dt>
          <dd className="font-semibold text-[var(--accent-emerald-strong)]">
            <SpoilerText text={job.normalReward} spoilerSafe={spoilerSafe} />
          </dd>
        </div>
      </dl>
      {job.hardModeManuscript && (
        <p className="font-semibold text-[var(--accent-gold-strong)]">
          Hard Mode Manuscript:{' '}
          <SpoilerText text={job.hardModeManuscript} spoilerSafe={spoilerSafe} />
        </p>
      )}
      <p className="border-t border-[var(--border-subtle)] pt-1.5 leading-relaxed text-[var(--text-primary)]">
        <Sparkles
          className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-gold-strong)]"
          aria-hidden="true"
        />
        <span className="font-semibold">Gold Star / Clear Tip: </span>
        <SpoilerText text={job.goldStarTip} spoilerSafe={spoilerSafe} allowReveal />
      </p>
    </div>
  );
});

export const ProtorelicDossierBody = memo(function ProtorelicDossierBody({
  proto,
  spoilerSafe,
}: {
  proto: ProtorelicEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-mono font-bold">
          {proto.region} · Phenomenon {proto.stepNumber}/4
        </span>
        <span className="atlas-badge-muted rounded-md px-2 py-0.5">{proto.unlockChapter}</span>
      </div>
      <p className="text-[var(--text-primary)]">
        <span className="font-semibold">Activity: </span>
        <SpoilerText text={proto.mechanic} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      <p className="font-semibold text-[var(--accent-emerald-strong)]">
        Reward: <SpoilerText text={proto.reward} spoilerSafe={spoilerSafe} />
      </p>
      {proto.notes && (
        <p className="text-[11px] text-[var(--text-muted)]">
          <SpoilerText text={proto.notes} spoilerSafe={spoilerSafe} />
        </p>
      )}
    </div>
  );
});

export const TreasureTroveDossierBody = memo(function TreasureTroveDossierBody({
  item,
  spoilerSafe,
}: {
  item: TreasureTroveEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-stamp atlas-badge-gold px-2 py-0.5 font-mono font-medium">
          <GoldSaucerTroveIcon className="h-3 w-3 shrink-0" />
          <span>Trove #{String(item.number).padStart(2, '0')} / 88</span>
        </span>
        <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-semibold">
          {item.category}
        </span>
        <span className="atlas-badge-muted rounded-md px-2 py-0.5 font-mono">{item.chapter}</span>
        {item.gpCost !== undefined && (
          <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-mono font-bold">
            {item.gpCost.toLocaleString()} GP
          </span>
        )}
      </div>
      <p className="text-[var(--text-primary)]">
        <GoldSaucerTroveIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-gold-strong)]" />
        <SpoilerText text={item.requirement} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      {item.bottleneckNote && (
        <p className="font-semibold text-[var(--accent-crimson-strong)]">
          Bottleneck Tip: <SpoilerText text={item.bottleneckNote} spoilerSafe={spoilerSafe} />
        </p>
      )}
    </div>
  );
});

export const PianoDossierBody = memo(function PianoDossierBody({
  song,
  spoilerSafe,
}: {
  song: PianoSongEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-badge-emerald rounded-md px-2 py-0.5 font-mono font-bold">
          Sheet #{song.number} · {song.difficultyStars}★
        </span>
        <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-mono font-bold">
          A-Rank: {song.aRankScore.toLocaleString()} · S-Rank: {song.sRankScore.toLocaleString()}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 font-bold ${
            song.requiredForTrophy ? 'atlas-badge-ocean' : 'atlas-badge-violet'
          }`}
        >
          {song.requiredForTrophy ? 'Required for Piano Virtuoso' : 'Bonus / True 100%'}
        </span>
      </div>
      <p className="text-[var(--text-primary)]">
        <PianoScoreIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-emerald-strong)]" />
        <SpoilerText text={song.chapterAndLocation} spoilerSafe={spoilerSafe} />
      </p>
      <p className="font-semibold text-[var(--accent-emerald-strong)]">
        Reward: <SpoilerText text={song.reward} spoilerSafe={spoilerSafe} />
      </p>
      {song.notes && (
        <p className="text-[11px] text-[var(--text-muted)]">
          <SpoilerText text={song.notes} spoilerSafe={spoilerSafe} />
        </p>
      )}
    </div>
  );
});

export const ManuscriptDossierBody = memo(function ManuscriptDossierBody({
  ms,
  spoilerSafe,
}: {
  ms: ManuscriptEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-badge-violet rounded-md px-2 py-0.5 font-bold">{ms.character}</span>
        <span className="atlas-badge-muted rounded-md px-2 py-0.5 font-mono">
          {ms.volume} · {ms.chapter}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 font-bold ${
            ms.difficulty === 'Hard Only' ? 'atlas-badge-gold' : 'atlas-badge-emerald'
          }`}
        >
          {ms.difficulty} (+10 SP)
        </span>
        <span className="atlas-badge-ocean rounded-md px-2 py-0.5">{ms.category}</span>
      </div>
      <p className="text-[var(--text-primary)]">
        <FolioConstellationIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-violet-strong)]" />
        <SpoilerText
          safeText={ms.spoilerSafeSource ?? ms.source}
          realText={ms.source}
          spoilerSafe={spoilerSafe}
          allowReveal
        />
      </p>
    </div>
  );
});

export const CombatSimDossierBody = memo(function CombatSimDossierBody({
  bout,
  spoilerSafe,
}: {
  bout: CombatSimEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-1.5 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`rounded-md px-2 py-0.5 font-bold ${
            bout.tier === 'Brutal Challenge' || bout.tier === 'Legendary Bout'
              ? 'atlas-badge-crimson'
              : 'atlas-badge-ocean'
          }`}
        >
          {bout.terminal} · {bout.tier}
        </span>
        <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-mono font-bold">
          {bout.rounds} · {bout.regionOrChapter}
        </span>
      </div>
      <p className="text-[var(--text-primary)]">
        <ChadleyVrSimIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-ocean-strong)]" />
        <span className="font-semibold">Unlock: </span>
        <SpoilerText text={bout.unlockRequirement} spoilerSafe={spoilerSafe} allowReveal />
      </p>
      <p className="font-semibold text-[var(--accent-emerald-strong)]">
        Reward: <SpoilerText text={bout.reward} spoilerSafe={spoilerSafe} />
      </p>
      {bout.notes && (
        <p className="text-[11px] text-[var(--text-muted)]">
          <SpoilerText text={bout.notes} spoilerSafe={spoilerSafe} allowReveal />
        </p>
      )}
      {bout.buildGuide && (
        <StrategyGuideDrawer guide={bout.buildGuide} spoilerSafe={spoilerSafe} />
      )}
    </div>
  );
});

export const QueensBloodCardDossierBody = memo(function QueensBloodCardDossierBody({
  card,
  spoilerSafe,
}: {
  card: QueensBloodCardEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-stamp atlas-badge-crimson px-2 py-0.5 font-mono font-medium">
          Card #{String(card.cardNumber).padStart(3, '0')}
        </span>
        <span className={`rounded-md px-2 py-0.5 font-semibold ${card.rarity === 'Legendary' ? 'atlas-badge-gold' : 'atlas-badge-ocean'}`}>
          {card.rarity}
        </span>
        <span className="atlas-badge-muted rounded-md px-2 py-0.5">
          {card.sourceType} · <SpoilerText text={card.chapter} spoilerSafe={spoilerSafe} />
        </span>
      </div>
      <p className="leading-relaxed">
        <strong className="text-[var(--text-primary)]">How to get it: </strong>
        <SpoilerText text={card.acquisition} spoilerSafe={spoilerSafe} allowReveal />
      </p>
    </div>
  );
});

export const ArenaBoutDossierBody = memo(function ArenaBoutDossierBody({
  bout,
  spoilerSafe,
}: {
  bout: ArenaBoutEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <p className="atlas-badge-crimson inline-block rounded-md px-2 py-0.5 font-semibold">
        {bout.venue} · <SpoilerText text={bout.tier} spoilerSafe={spoilerSafe} />
      </p>
      <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <DossierDetail label="How to unlock" text={bout.unlockRequirement} spoilerSafe={spoilerSafe} />
        <DossierDetail label="First-clear reward" text={bout.reward} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Enemies" text={bout.enemiesSummary} spoilerSafe={spoilerSafe} />
        {bout.notes && <DossierDetail label="Notes" text={bout.notes} spoilerSafe={spoilerSafe} />}
      </dl>
    </div>
  );
});

export const RegionalIntelDossierBody = memo(function RegionalIntelDossierBody({
  entry,
  spoilerSafe,
}: {
  entry: RegionalIntelItemEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-stamp atlas-badge-ocean px-2 py-0.5 font-mono font-medium">{entry.kind}</span>
        <span data-region={entry.region} className="atlas-region-mark px-2 py-0.5 font-mono text-[11px] font-medium">
          {entry.region} · <SpoilerText text={entry.chapter} spoilerSafe={spoilerSafe} />
        </span>
      </div>
      <p className="leading-relaxed">
        <SpoilerText text={entry.details} spoilerSafe={spoilerSafe} allowReveal />
      </p>
    </div>
  );
});

export const DateCompanionDossierBody = memo(function DateCompanionDossierBody({
  date,
  spoilerSafe,
}: {
  date: DateCompanionEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <p className="atlas-badge-violet inline-block rounded-md px-2 py-0.5 font-semibold">
        <SpoilerText text={date.chapter} spoilerSafe={spoilerSafe} />
      </p>
      <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
        <DossierDetail label="Date requirements" text={date.requirements} spoilerSafe={spoilerSafe} />
        <DossierDetail label="Loveless role" text={date.lovelessRole} spoilerSafe={spoilerSafe} />
      </dl>
    </div>
  );
});

export const AchievementDossierBody = memo(function AchievementDossierBody({
  ach,
  spoilerSafe,
}: {
  ach: AchievementEntry;
  spoilerSafe?: boolean;
}) {
  return (
    <div className="space-y-2 text-xs text-[var(--text-secondary)]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="atlas-badge-gold rounded-md px-2 py-0.5 font-mono font-bold">
          #{String(ach.number).padStart(2, '0')} · {ach.psGrade}
        </span>
        <span className="atlas-badge-ocean rounded-md px-2 py-0.5 font-semibold">{ach.tag}</span>
        {ach.hidden && (
          <span className="atlas-badge-muted rounded-md px-2 py-0.5">Hidden</span>
        )}
      </div>
      <p className="font-medium text-[var(--text-primary)]">
        <PlayLogTrophyIcon className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-gold-strong)]" />
        <SpoilerText text={ach.description} spoilerSafe={spoilerSafe} />
      </p>
      <p className="leading-relaxed">
        <ShieldAlert
          className="mr-1 inline h-3.5 w-3.5 text-[var(--accent-emerald-strong)]"
          aria-hidden="true"
        />
        <SpoilerText text={ach.guideTip} spoilerSafe={spoilerSafe} allowReveal />
      </p>
    </div>
  );
});
