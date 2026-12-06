import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useT } from '../content/i18n';
import { useNarration, voice } from '../game/audio';
import { store } from '../state/store';
import { StoryCanvas } from './StoryCanvas';

const PANELS = 5;

/** Scripted, non-graphic ending. Nothing the player does here changes the outcome. */
export function ResolutionPanels() {
  const t = useT();
  const [i, setI] = useState(0);
  const next = () => (i + 1 < PANELS ? setI(i + 1) : store.dispatch({ type: 'PANELS_DONE' }));
  useNarration(t(`res.${i + 1}`));
  // The lion is heard when he first appears, and again when he roars at the well.
  useEffect(() => {
    if (i === 0 || i === 3) voice('lion');
  }, [i]);
  return (
    <section className="screen resolution">
      <StoryCanvas panel={i} />
      <div className="panel story">
        <AnimatePresence mode="wait">
          <motion.p key={i} className="line" aria-live="polite" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            {t(`res.${i + 1}`)}
          </motion.p>
        </AnimatePresence>
        <div className="row between">
          <span className="pips" aria-label={`${i + 1} / ${PANELS}`}>
            {[...Array(PANELS)].map((_, n) => (
              <span key={n} className={n <= i ? 'pip on' : 'pip'} />
            ))}
          </span>
          <button className="btn primary" onClick={next} autoFocus>
            {t('ui.next')}
          </button>
        </div>
      </div>
    </section>
  );
}
