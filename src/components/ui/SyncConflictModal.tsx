import { useState } from 'react';
import { AlertTriangle, Cloud, GitMerge, Laptop, LogOut } from 'lucide-react';
import { getProgressLabel } from '../../data/progressLabels';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { ModalShell } from './ModalShell';

interface SyncConflictModalProps {
  shouldRestoreFocus?: () => boolean;
}

export function SyncConflictModal({ shouldRestoreFocus }: SyncConflictModalProps = {}) {
  const { conflict, resolveConflict, signOut, state } = useGuideProgress();
  const [busyChoice, setBusyChoice] = useState<'local' | 'cloud' | 'merge' | 'signout' | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!conflict) return null;

  const spoilerSafe = state.preferences.spoilerSafe;
  const localTotal = Object.keys(conflict.localState.checked).length;
  const cloudTotal = Object.keys(conflict.cloudState.checked).length;

  const handleResolve = async (choice: 'local' | 'cloud' | 'merge') => {
    if (busyChoice !== null) return;
    setErrorMessage(null);
    setBusyChoice(choice);
    try {
      await resolveConflict(choice);
    } catch {
      setErrorMessage('Could not finish syncing right now. Please try again in a moment.');
    } finally {
      setBusyChoice(null);
    }
  };

  const handleSignOut = async () => {
    if (busyChoice !== null) return;
    setErrorMessage(null);
    setBusyChoice('signout');
    try {
      await signOut();
    } catch {
      setErrorMessage('Could not sign out right now. Please try again in a moment.');
    } finally {
      setBusyChoice(null);
    }
  };

  return (
    <ModalShell
      open={true}
      onClose={() => {}}
      closeDisabled={true}
      shouldRestoreFocus={shouldRestoreFocus}
      title="Choose How to Combine Your Progress"
      subtitle="We found different Gaia Atlas progress on this device and in your cloud save. Pick how you want to continue."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {errorMessage && (
          <div role="alert" className="atlas-callout-crimson flex items-start gap-2.5 p-3 text-sm">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{errorMessage}</p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="atlas-inset space-y-2 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-emerald-strong)]">
              <Laptop className="h-4 w-4" aria-hidden="true" />
              <span>This Device ({localTotal} checked)</span>
            </div>
            {conflict.addedLocalIds.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No extra items checked only here.</p>
            ) : (
              <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-[var(--text-secondary)]">
                {conflict.addedLocalIds.slice(0, 25).map((id) => (
                  <li key={id} className="truncate">
                    + {getProgressLabel(id, spoilerSafe)}
                  </li>
                ))}
                {conflict.addedLocalIds.length > 25 && (
                  <li className="font-semibold text-[var(--text-muted)]">
                    …and {conflict.addedLocalIds.length - 25} more
                  </li>
                )}
              </ul>
            )}
          </div>

          <div className="atlas-inset space-y-2 p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-ocean-strong)]">
              <Cloud className="h-4 w-4" aria-hidden="true" />
              <span>Cloud Save ({cloudTotal} checked)</span>
            </div>
            {conflict.addedCloudIds.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No extra items checked only in cloud.
              </p>
            ) : (
              <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-[var(--text-secondary)]">
                {conflict.addedCloudIds.slice(0, 25).map((id) => (
                  <li key={id} className="truncate">
                    + {getProgressLabel(id, spoilerSafe)}
                  </li>
                ))}
                {conflict.addedCloudIds.length > 25 && (
                  <li className="font-semibold text-[var(--text-muted)]">
                    …and {conflict.addedCloudIds.length - 25} more
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {conflict.differingNoteKeys.length > 0 && (
          <p className="text-xs text-[var(--text-secondary)]">
            <span className="font-bold text-[var(--text-primary)]">Differing Notes: </span>
            {conflict.differingNoteKeys.length} expedition note section
            {conflict.differingNoteKeys.length === 1 ? '' : 's'} differ between this device and the
            cloud.
          </p>
        )}

        {conflict.differingWatchpointIds.length > 0 && (
          <p className="text-xs text-[var(--text-secondary)]">
            <span className="font-bold text-[var(--text-primary)]">Reviewed Cutoff Alerts: </span>
            {conflict.differingWatchpointIds.length} critical watchpoint review
            {conflict.differingWatchpointIds.length === 1 ? ' mark differs' : ' marks differ'}{' '}
            between this device and the cloud.
          </p>
        )}

        <p className="text-xs text-[var(--text-secondary)]">
          <span className="font-bold text-[var(--text-primary)]">Merge Both</span> combines new
          checkmarks, reviewed alerts, and notes from both devices (staying within the
          4,000-character section limit) while honoring recent unchecks since your last sync.
        </p>

        <div className="grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('merge')}
            className="atlas-btn-primary atlas-touch inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs"
          >
            <GitMerge className="h-4 w-4" aria-hidden="true" />
            <span>{busyChoice === 'merge' ? 'Merging…' : 'Merge Both (Recommended)'}</span>
          </button>
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('local')}
            className="atlas-btn-ghost atlas-touch inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold"
          >
            <Laptop className="h-4 w-4" aria-hidden="true" />
            <span>{busyChoice === 'local' ? 'Saving…' : 'Keep This Device'}</span>
          </button>
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleResolve('cloud')}
            className="atlas-btn-ghost atlas-touch inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-bold"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>{busyChoice === 'cloud' ? 'Loading…' : 'Keep Cloud Save'}</span>
          </button>
        </div>

        <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
          <button
            type="button"
            disabled={busyChoice !== null}
            onClick={() => void handleSignOut()}
            className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[var(--text-secondary)]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{busyChoice === 'signout' ? 'Signing Out…' : 'Sign Out Instead'}</span>
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
