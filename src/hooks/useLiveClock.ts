import { useEffect, useState } from 'react';

/**
 * Lightweight browser clock hook that ticks automatically and refreshes immediately
 * when the visitor returns to the tab, ensuring tender deadlines and event statuses
 * update in real time without manual page reloads.
 */
export function useLiveClock(intervalMs = 30_000): number {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const syncClock = () => setNowMs(Date.now());
    const timer = window.setInterval(syncClock, intervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncClock();
      }
    };

    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [intervalMs]);

  return nowMs;
}
