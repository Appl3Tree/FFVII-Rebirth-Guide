import { Filter, RotateCcw } from 'lucide-react';
import { ALL_SCOPES } from '../../lib/storage';
import type { GuideScopeTag } from '../../types/guide';
import { SCOPE_OPTIONS } from './scopeUtils';

interface ScopeFilterBarProps {
  activeScopes: readonly GuideScopeTag[];
  visibleScopes?: readonly GuideScopeTag[];
  onToggleScope: (scope: GuideScopeTag) => void;
  onResetScopes: () => void;
  compact?: boolean;
  caption?: string;
}

export function ScopeFilterBar({
  activeScopes,
  visibleScopes,
  onToggleScope,
  onResetScopes,
  compact = false,
  caption,
}: ScopeFilterBarProps) {
  const options = visibleScopes
    ? SCOPE_OPTIONS.filter((opt) => visibleScopes.includes(opt.id))
    : SCOPE_OPTIONS;
  const activeVisibleCount = options.filter((opt) => activeScopes.includes(opt.id)).length;
  const isNarrowed = visibleScopes
    ? activeVisibleCount < options.length
    : activeScopes.length < ALL_SCOPES.length;

  return (
    <div
      role="group"
      aria-label="Category filters"
      className={compact ? 'space-y-1.5' : 'space-y-2'}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-atlas text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald-strong)]">
          <Filter className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filter Steps</span>
          {isNarrowed && (
            <span className="font-mono font-medium normal-case tracking-normal text-[var(--text-muted)]">
              ({activeVisibleCount}/{options.length} active)
            </span>
          )}
        </span>
        {isNarrowed && (
          <button
            type="button"
            onClick={onResetScopes}
            className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Show All</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = activeScopes.includes(opt.id);
          const isOnlyActive = active && (activeScopes.length === 1 || activeVisibleCount === 1);
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              disabled={isOnlyActive}
              title={
                isOnlyActive
                  ? 'At least one filter must stay on'
                  : `Toggle ${opt.label}`
              }
              onClick={() => onToggleScope(opt.id)}
              className={`atlas-touch inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-80 ${
                active
                  ? 'atlas-badge-emerald'
                  : 'border-[var(--border-control)] bg-[var(--bg-inset)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {compact ? opt.shortLabel : opt.label}
            </button>
          );
        })}
      </div>

      {caption && <p className="text-xs text-[var(--text-muted)]">{caption}</p>}
    </div>
  );
}
