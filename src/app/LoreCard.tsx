import { AnimatePresence, motion } from 'framer-motion';
import { useT } from '../content/i18n';
import { useNarration } from '../game/audio';
import { closeLore, useStore } from '../state/store';
import { LampIcon } from './art';

/** Story Lamp: an optional card about the wider tradition. Always labelled as separate from the Panchatantra tale. */
export function LoreCard() {
  const t = useT();
  const id = useStore((s) => s.loreOpen);
  useNarration(id ? `${t(`lore.${id}.title`)}. ${t(`lore.${id}.body`)}` : '');
  return (
    <AnimatePresence>
      {id && (
        <motion.div className="scrim" onClick={closeLore} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="panel lore"
            role="dialog"
            aria-modal="true"
            aria-labelledby="lore-title"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className="lore-head">
              <LampIcon /> {t('ui.lore')}
            </div>
            <h2 id="lore-title">{t(`lore.${id}.title`)}</h2>
            <p>{t(`lore.${id}.body`)}</p>
            <p className="label dark">{t('ui.loreLabel')}</p>
            <button className="btn primary" onClick={closeLore} autoFocus>
              {t('ui.close')}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
