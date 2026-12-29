import { useEffect, useState } from 'react';

export function useWakeLock() {
  const supported = typeof navigator !== 'undefined' && typeof navigator.wakeLock?.request === 'function';
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState<'waiting' | 'active' | 'declined'>('waiting');

  useEffect(() => {
    if (!enabled || !supported) return;
    let cancelled = false;
    let requesting = false;
    let lock: WakeLockSentinel | undefined;

    async function acquire() {
      if (cancelled || requesting || (lock && !lock.released) || document.visibilityState !== 'visible') return;
      requesting = true;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (cancelled || document.visibilityState !== 'visible') {
          if (!next.released) void next.release().catch(() => {});
          return;
        }
        lock = next;
        next.addEventListener('release', () => {
          if (cancelled || lock !== next) return;
          lock = undefined;
          setStatus('waiting');
        }, { once: true });
        setStatus(next.released ? 'waiting' : 'active');
      } catch {
        if (!cancelled) setStatus('declined');
      } finally {
        requesting = false;
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === 'visible') void acquire();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    void acquire();
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (lock && !lock.released) void lock.release().catch(() => {});
    };
  }, [enabled, supported]);

  return {
    supported,
    enabled,
    active: enabled && status === 'active',
    statusMessage: enabled && status === 'declined'
      ? 'The browser or battery saver declined the screen wake lock.'
      : null,
    toggle() {
      setStatus('waiting');
      setEnabled((value) => !value);
    },
  };
}
