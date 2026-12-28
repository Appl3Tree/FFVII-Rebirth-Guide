import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { getSearchIndex, runSearchWithTotal } from '../../lib/search';
import type { SearchResultItem } from '../../types/guide';
import { ModalShell } from './ModalShell';

interface CommandPaletteProps {
  open: boolean;
  onClose: (options?: { skipFocusRestore?: boolean }) => void;
  onSelect: (item: SearchResultItem) => void;
  shouldRestoreFocus?: () => boolean;
}

export function CommandPalette({
  open,
  onClose,
  onSelect,
  shouldRestoreFocus,
}: CommandPaletteProps) {
  const { state } = useGuideProgress();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipReturnFocusRef = useRef(false);
  const keyboardNavRef = useRef(false);
  const listboxId = useId();

  const spoilerSafe = state.preferences.spoilerSafe;

  const searchIndex = useMemo(() => getSearchIndex(spoilerSafe), [spoilerSafe]);
  const { items: results, total: totalMatches } = useMemo(
    () => runSearchWithTotal(searchIndex, query, 40),
    [searchIndex, query],
  );
  const activeItem = results[activeIndex];

  useEffect(() => {
    if (open) {
      skipReturnFocusRef.current = false;
    }
    keyboardNavRef.current = false;
    setQuery('');
    setActiveIndex(0);
  }, [open]);

  useEffect(() => {
    keyboardNavRef.current = false;
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !keyboardNavRef.current) return;
    keyboardNavRef.current = false;
    const current = results[activeIndex];
    if (!current) return;
    const el = document.getElementById(`cmd-opt-${current.id}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [open, activeIndex, results]);

  const handleChoose = (item: SearchResultItem) => {
    skipReturnFocusRef.current = true;
    onSelect(item);
    onClose({ skipFocusRestore: true });
  };

  return (
    <ModalShell
      open={open}
      onClose={() => onClose()}
      shouldRestoreFocus={shouldRestoreFocus ?? (() => !skipReturnFocusRef.current)}
      initialFocusRef={inputRef}
      title="Search Gaia Expedition Atlas"
      subtitle="Jump directly to any Chapter, Odd Job, Protorelic, Excavation Chip, Johnny's Treasure Trove item, Piano Song, Manuscript, VR Bout, Enemy Intel, Weapon, Materia, Transmuter Recipe, Shop, or Trophy."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="relative flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-autocomplete="list"
              aria-controls={results.length > 0 ? listboxId : undefined}
              aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
              value={query}
              maxLength={120}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || results.length === 0) return;
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  if (results.length > 1) {
                    keyboardNavRef.current = true;
                    setActiveIndex((prev) => (prev + 1) % results.length);
                  }
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  if (results.length > 1) {
                    keyboardNavRef.current = true;
                    setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
                  }
                } else if (e.key === 'Enter') {
                  const chosen = results[activeIndex];
                  if (chosen) {
                    e.preventDefault();
                    handleChoose(chosen);
                  }
                }
              }}
              placeholder="Search Genji Gloves, Magnify, Can't Stop Won't Stop, Piano, Gotterdammerung, Quetzalcoatl…"
              aria-label="Search the Final Fantasy VII Rebirth guide"
              className="atlas-control w-full py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1 px-3 py-2 text-xs font-medium"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
          <span role="status" aria-live="polite">
            {query.trim().length === 0
              ? `Quick Chapter jump — type to search all ${searchIndex.length.toLocaleString()} records`
              : totalMatches === 0
                ? `No Atlas records matched "${query.trim()}".`
                : totalMatches > results.length
                  ? `Showing top ${results.length} of ${totalMatches.toLocaleString()} matching records`
                  : `${totalMatches} matching ${totalMatches === 1 ? 'record' : 'records'}`}
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-wider sm:inline">
            ↑↓ Move · Enter Jump · Esc Close
          </span>
        </div>

        {results.length === 0 ? (
          <div className="atlas-inset p-6 text-center text-sm text-[var(--text-secondary)]">
            No Atlas records matched &ldquo;{query.trim()}&rdquo;.
          </div>
        ) : (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Gaia Expedition Atlas search results"
            className="max-h-[52vh] space-y-1.5 overflow-y-auto pr-1"
          >
            {results.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <li
                  key={item.id}
                  id={`cmd-opt-${item.id}`}
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => {
                    keyboardNavRef.current = false;
                    setActiveIndex(idx);
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handleChoose(item)}
                  className={`atlas-touch flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-[var(--accent-emerald)] bg-[var(--accent-emerald-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-inset)] hover:border-[var(--accent-ocean)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="atlas-badge-ocean rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide">
                        {item.kind}
                      </span>
                      <span className="truncate text-sm font-bold text-[var(--text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[var(--accent-emerald-strong)]"
                    aria-hidden="true"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </ModalShell>
  );
}
