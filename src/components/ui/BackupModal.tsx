import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useGuideProgress } from '../../hooks/useGuideProgress';
import { MAX_IMPORT_BYTES } from '../../lib/storage';
import { ModalShell } from './ModalShell';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  shouldRestoreFocus?: () => boolean;
}

function toFriendlyImportError(err: unknown): string {
  const raw = err instanceof Error ? err.message : '';
  const lower = raw.toLowerCase();

  if (lower.includes('sign-in changed')) {
    return 'Your account changed while this window was open. Reopen Backup & Restore and try again.';
  }
  if (lower.includes('empty')) {
    return 'No backup data was found. Choose a saved backup file or paste your backup text first.';
  }
  if (lower.includes('1 mb') || lower.includes('maximum allowed size')) {
    return 'That backup exceeds the 1 MB size limit. Please choose a valid backup exported from this guide.';
  }
  if (lower.includes('different guide')) {
    return 'That backup belongs to a different guide and cannot be restored here.';
  }
  if (lower.includes('unsupported') || lower.includes('version') || lower.includes('format')) {
    return 'This backup file is not recognized or uses an unsupported format.';
  }
  if (
    lower.includes('checklist') ||
    lower.includes('notes') ||
    lower.includes('disallowed') ||
    lower.includes('invalid') ||
    lower.includes('maximum of')
  ) {
    return 'This backup contains damaged or invalid entries and could not be restored.';
  }
  return 'Could not restore that backup. Please use an unmodified backup exported from this guide.';
}

export function BackupModal({ open, onClose, shouldRestoreFocus }: BackupModalProps) {
  const { exportBackup, importBackup, resetProgress, getAuthGeneration } = useGuideProgress();

  const [pasteText, setPasteText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  const openedAuthGenRef = useRef<number>(0);
  const sessionRef = useRef<number>(0);
  const resetTriggerRef = useRef<HTMLButtonElement | null>(null);
  const cancelResetBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevConfirmResetRef = useRef(false);

  useEffect(() => {
    if (open) {
      openedAuthGenRef.current = getAuthGeneration();
      sessionRef.current += 1;
      setStatusMessage(null);
      setErrorMessage(null);
      setConfirmReset(false);
      setBusy(false);
    } else {
      setBusy(false);
      setPasteText('');
      setConfirmReset(false);
    }
    return () => {
      sessionRef.current += 1;
    };
  }, [open, getAuthGeneration]);

  useEffect(() => {
    if (!open) {
      prevConfirmResetRef.current = false;
      return undefined;
    }
    const prev = prevConfirmResetRef.current;
    prevConfirmResetRef.current = confirmReset;
    if (!prev && confirmReset) {
      const frame = window.requestAnimationFrame(() => {
        cancelResetBtnRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    }
    if (prev && !confirmReset) {
      const frame = window.requestAnimationFrame(() => {
        resetTriggerRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [open, confirmReset]);

  const handleDownload = () => {
    if (busy) return;
    setErrorMessage(null);
    setStatusMessage(null);
    let url: string | null = null;
    try {
      const text = exportBackup();
      const blob = new Blob([text], { type: 'application/json' });
      url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ff7-rebirth-atlas-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      try {
        a.click();
      } finally {
        document.body.removeChild(a);
      }
      setStatusMessage('Backup file downloaded cleanly.');
    } catch {
      setErrorMessage('Could not create the backup file right now.');
    } finally {
      if (url) URL.revokeObjectURL(url);
    }
  };

  const handleCopy = async () => {
    if (busy) return;
    sessionRef.current += 1;
    const mySession = sessionRef.current;
    setErrorMessage(null);
    setStatusMessage(null);
    let text = '';
    try {
      text = exportBackup();
    } catch {
      setErrorMessage('Could not prepare your backup text right now.');
      return;
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      setBusy(true);
      try {
        await navigator.clipboard.writeText(text);
        if (mySession !== sessionRef.current) return;
        setStatusMessage('Backup text copied to clipboard.');
        return;
      } catch {
        if (mySession !== sessionRef.current) return;
        // Fall through to manual copy box
      } finally {
        if (mySession === sessionRef.current) {
          setBusy(false);
        }
      }
    }
    if (mySession !== sessionRef.current) return;
    setPasteText(text);
    setStatusMessage('Backup text placed in the box below so you can copy it manually.');
  };

  const applyImportText = (rawText: string) => {
    setErrorMessage(null);
    setStatusMessage(null);
    setBusy(true);
    try {
      const {
        checkedCount: itemCount,
        notesCount: noteCount,
        persisted,
      } = importBackup(rawText, openedAuthGenRef.current);
      if (!persisted) {
        setPasteText((prev) => (prev.trim().length > 0 ? prev : rawText));
        setErrorMessage(
          'Your backup was loaded for this session, but browser storage is full or unavailable and could not save it. Keep your backup text safe or free up space.',
        );
        return;
      }
      setStatusMessage(
        `Restored ${itemCount} completed ${itemCount === 1 ? 'item' : 'items'} and ${noteCount} saved ${noteCount === 1 ? 'note' : 'notes'}.`,
      );
      setPasteText('');
    } catch (err) {
      setErrorMessage(toFriendlyImportError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || busy) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setErrorMessage(
        'That backup exceeds the 1 MB size limit. Please choose a valid backup exported from this guide.',
      );
      return;
    }
    sessionRef.current += 1;
    const mySession = sessionRef.current;
    setBusy(true);
    try {
      const text = await file.text();
      if (mySession !== sessionRef.current) return;
      applyImportText(text);
    } catch {
      if (mySession !== sessionRef.current) return;
      setErrorMessage('Could not read the selected file.');
      setBusy(false);
    }
  };

  const handleReset = () => {
    if (busy) return;
    sessionRef.current += 1;
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const persisted = resetProgress(openedAuthGenRef.current);
      setConfirmReset(false);
      if (!persisted) {
        setErrorMessage(
          'Progress was cleared in this window, but browser storage could not save the change. Reloading may restore older progress.',
        );
      } else {
        setStatusMessage('All checklist progress and notes have been cleared.');
      }
    } catch (err) {
      setConfirmReset(false);
      setErrorMessage(toFriendlyImportError(err));
    }
  };

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      shouldRestoreFocus={shouldRestoreFocus}
      title="Backup & Restore Progress"
      subtitle="Export a portable copy of your FFVII Rebirth Expedition Atlas progress or restore from an earlier backup."
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {errorMessage && (
          <div role="alert" className="atlas-callout-crimson flex items-start gap-2.5 p-3 text-xs">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-crimson-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{errorMessage}</p>
          </div>
        )}

        {statusMessage && (
          <div role="status" className="atlas-callout-emerald flex items-start gap-2.5 p-3 text-xs">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-emerald-strong)]"
              aria-hidden="true"
            />
            <p className="text-[var(--text-primary)]">{statusMessage}</p>
          </div>
        )}

        <section className="atlas-inset space-y-2.5 p-4">
          <h3 className="font-atlas text-sm font-bold tracking-tight text-[var(--text-primary)]">
            Export Current Progress
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Saves all completed Chapters, World Intel, Odd Jobs, Johnny&rsquo;s Treasure Trove,
            Manuscripts, VR bouts, Enemy Intel, Weapons, Trophies, notes, and preferences.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={handleDownload}
              className="atlas-btn-primary atlas-touch inline-flex items-center gap-2 px-4 py-2 text-xs disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download Backup File</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCopy()}
              className="atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-4 py-2 text-xs font-bold disabled:opacity-50"
            >
              <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
              <span>Copy Backup Text</span>
            </button>
          </div>
        </section>

        <section className="atlas-inset space-y-3 p-4">
          <h3 className="font-atlas text-sm font-bold tracking-tight text-[var(--text-primary)]">
            Restore From Backup
          </h3>
          <div>
            <input
              type="file"
              disabled={busy}
              accept=".json,application/json,text/plain"
              onChange={(e) => void handleFileChange(e)}
              className="peer sr-only"
              id="atlas-backup-file-input"
            />
            <label
              htmlFor="atlas-backup-file-input"
              className={`atlas-btn-ghost atlas-touch inline-flex items-center gap-2 px-4 py-2 text-xs font-bold peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent-emerald)] ${
                busy ? 'pointer-events-none opacity-50' : 'cursor-pointer'
              }`}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Choose Backup File…</span>
            </label>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="atlas-backup-paste"
              className="block text-xs font-semibold text-[var(--text-secondary)]"
            >
              Or paste backup text here
            </label>
            <textarea
              id="atlas-backup-paste"
              rows={4}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste exported backup text here…"
              className="atlas-control w-full p-2.5 font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || pasteText.trim().length === 0}
              onClick={() => applyImportText(pasteText)}
              className="atlas-btn-primary atlas-touch inline-flex items-center gap-2 px-4 py-2 text-xs disabled:opacity-50"
            >
              <span>{busy ? 'Restoring…' : 'Restore Pasted Backup'}</span>
            </button>
            {pasteText.length > 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setPasteText('')}
                className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-semibold disabled:opacity-50"
              >
                Clear
              </button>
            )}
          </div>
        </section>

        <section className="atlas-callout-crimson space-y-2.5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-atlas text-sm font-bold tracking-tight text-[var(--text-primary)]">
                Reset All Progress
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Clears every checked item and note in this guide. Export a backup first if unsure.
              </p>
            </div>
            {!confirmReset ? (
              <button
                ref={resetTriggerRef}
                type="button"
                disabled={busy}
                onClick={() => setConfirmReset(true)}
                className="atlas-btn-ghost atlas-touch inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-[var(--accent-crimson-strong)] disabled:opacity-50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset All Progress</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReset}
                  className="atlas-btn-danger atlas-touch px-3 py-2 text-xs disabled:opacity-50"
                >
                  Confirm Reset
                </button>
                <button
                  ref={cancelResetBtnRef}
                  type="button"
                  disabled={busy}
                  onClick={() => setConfirmReset(false)}
                  className="atlas-btn-ghost atlas-touch px-3 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </ModalShell>
  );
}
