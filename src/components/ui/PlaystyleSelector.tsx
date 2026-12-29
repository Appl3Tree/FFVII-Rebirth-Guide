import { memo } from 'react';
import { Compass, Crown, ShieldAlert, ShieldCheck, Trophy } from 'lucide-react';
import type { PlaystyleProgressSummary } from '../../data/progressIds';
import type { PlaystyleMode, RecoveryStatus } from '../../types/guide';
import { SpoilerText } from './SpoilerText';

const PLAYSTYLE_OPTIONS: readonly {
  id: PlaystyleMode;
  label: string;
  shortLabel: string;
  tagline: string;
}[] = [
  {
    id: 'story',
    label: 'Story / Casual',
    shortLabel: 'Story',
    tagline: 'Zero Missables',
  },
  {
    id: 'platinum',
    label: 'Platinum / Trophies',
    shortLabel: 'Platinum',
    tagline: "The Planet's Hope",
  },
  {
    id: '100%',
    label: 'True 100%',
    shortLabel: 'True 100%',
    tagline: 'Full Play Log',
  },
];

const MODE_ICON = {
  story: Compass,
  platinum: Trophy,
  '100%': Crown,
} as const;

export const PlaystyleSelector = memo(function PlaystyleSelector({
  mode,
  onChange,
  summary,
  compact = false,
  headingId,
}: {
  mode: PlaystyleMode;
  onChange: (next: PlaystyleMode) => void;
  summary: PlaystyleProgressSummary;
  compact?: boolean;
  headingId?: string;
}) {
  const labelId = headingId ?? 'playstyle-mode-label';
  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p id={labelId} className="font-atlas text-xs font-bold uppercase tracking-wider text-[var(--accent-gold-strong)] sm:text-sm sm:normal-case sm:tracking-normal sm:text-[var(--text-primary)]">
          Playstyle Mode
        </p>
        <p role="status" className="font-mono text-xs font-semibold tabular-nums text-[var(--text-secondary)]">
          {summary.label} · {summary.done} / {summary.total} ({summary.percent}%)
        </p>
      </div>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {PLAYSTYLE_OPTIONS.map((option) => {
          const Icon = MODE_ICON[option.id];
          const selected = mode === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.id)}
              className={`atlas-touch inline-flex items-center gap-2 px-3 py-2 text-left text-xs font-bold sm:text-sm ${
                selected ? 'atlas-btn-active' : 'atlas-btn-ghost'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="flex flex-col leading-tight">
                <span>{option.label}</span>
                {!compact && (
                  <span className="font-mono text-[10px] font-medium opacity-80">
                    {option.tagline}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
        {summary.scopeDescription}
      </p>
    </div>
  );
});

const RECOVERY_META: Record<
  RecoveryStatus,
  { label: string; badgeClass: string; Icon: typeof ShieldCheck }
> = {
  'chapter-select': {
    label: 'Chapter Select Recoverable',
    badgeClass: 'atlas-badge-ocean',
    Icon: ShieldCheck,
  },
  'playthrough-lock-in': {
    label: 'Playthrough Lock-In',
    badgeClass: 'atlas-badge-gold',
    Icon: ShieldAlert,
  },
  permanent: {
    label: 'Permanent — Gone Forever',
    badgeClass: 'atlas-badge-crimson',
    Icon: ShieldAlert,
  },
};

export const RecoveryStatusBadge = memo(function RecoveryStatusBadge({
  status,
  note,
  spoilerSafe,
}: {
  status: RecoveryStatus;
  note?: string;
  spoilerSafe?: boolean;
}) {
  const { label, badgeClass, Icon } = RECOVERY_META[status];
  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`atlas-stamp ${badgeClass} px-2 py-0.5 font-mono text-[11px] font-bold`}
      >
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
      {note && (
        <span className="text-xs text-[var(--text-secondary)]">
          <SpoilerText text={note} spoilerSafe={spoilerSafe} allowReveal />
        </span>
      )}
    </div>
  );
});
