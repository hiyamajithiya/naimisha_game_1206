import { AnimatePresence, motion } from 'framer-motion';
import { DIALOGUES } from '../content/dialogues';
import { useT } from '../content/i18n';
import { nextLine, useStore } from '../state/store';

export function DialogueBox() {
  const t = useT();
  const d = useStore((s) => s.dialogue);
  return (
    <AnimatePresence>
      {d && (
        <motion.div className="panel dialogue" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          <div className={`speaker ${DIALOGUES[d.id].speaker}`}>{t(`name.${DIALOGUES[d.id].speaker}`)}</div>
          <p className="line" aria-live="polite">
            {t(`dlg.${d.id}.${d.line + 1}`)}
          </p>
          <button className="btn primary" onClick={nextLine}>
            {t('ui.next')} <kbd>E</kbd>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
