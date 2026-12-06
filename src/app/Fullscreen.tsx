import { useEffect, useState } from 'react';
import { useT } from '../content/i18n';
import { toast } from '../state/store';

// Older Safari and some Android browsers only have the webkit-prefixed API.
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void };
type El = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };
const active = () => !!(document.fullscreenElement || (document as Doc).webkitFullscreenElement);

export async function toggleFullscreen() {
  const doc = document as Doc, el = document.documentElement as El;
  try {
    if (active()) return await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.());
    const enter = el.requestFullscreen ? () => el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen?.bind(el);
    if (!enter) throw new Error('unsupported');
    await enter();
  } catch {
    // iPhone Safari, in-app file viewers and embedded previews cannot do it: say so instead of failing silently.
    return toast('ui.fullscreenNo');
  }
  try {
    // phones: turn to landscape where the browser allows it
    await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape');
  } catch {
    /* orientation lock refused: full screen still works */
  }
}

/** Full screen toggle (also the F key). Hidden when the game already runs as an installed full-screen app. */
export function FullscreenButton({ className = 'btn icon' }: { className?: string }) {
  const t = useT();
  const [on, setOn] = useState(active);
  useEffect(() => {
    const sync = () => setOn(active());
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);
  if (matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return null;
  return (
    <button
      className={className}
      aria-label={t('ui.fullscreen')}
      title={`${t('ui.fullscreen')} (F)`}
      aria-pressed={on}
      onClick={(e) => {
        e.currentTarget.blur(); // or Enter / Space during play would toggle full screen again
        void toggleFullscreen();
      }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="#1E2A26" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d={on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'} />
      </svg>
    </button>
  );
}
