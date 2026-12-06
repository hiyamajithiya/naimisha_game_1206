import { useEffect, useState } from 'react';
import { useT } from '../content/i18n';

/** Full screen toggle. Hidden where the browser cannot do it (iPhone Safari), so the button never pretends to work. */
export function FullscreenButton({ className = 'btn icon' }: { className?: string }) {
  const t = useT();
  const [on, setOn] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const sync = () => setOn(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  if (!document.fullscreenEnabled) return null;
  const toggle = async (e: { currentTarget: HTMLElement }) => {
    e.currentTarget.blur(); // or Enter / Space during play would toggle full screen again
    try {
      if (document.fullscreenElement) return await document.exitFullscreen();
      await document.documentElement.requestFullscreen();
      // phones: turn to landscape where the browser allows it
      await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape');
    } catch {
      /* refused by the browser: stay as we are */
    }
  };
  return (
    <button className={className} aria-label={t('ui.fullscreen')} title={t('ui.fullscreen')} aria-pressed={on} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#1E2A26" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} />
      </svg>
    </button>
  );
}
