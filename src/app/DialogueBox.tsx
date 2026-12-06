import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DIALOGUES } from '../content/dialogues';
import { useT } from '../content/i18n';
import { hush, talk } from '../game/audio';
import { nextLine, useStore } from '../state/store';

export function DialogueBox() {
  const t = useT();
  const d = useStore((s) => s.dialogue);
  const a = useStore((s) => s.anchor);
  const companion = useStore((s) => s.companion);
  const name = useStore((s) => s.playerName);
  const locale = useStore((s) => s.locale);
  // Speech bubble beside the speaker: above the head, or below when the speaker is near the top of the view.
  const cx = Math.min(73, Math.max(27, a.x * 100)), below = a.y < 0.4;
  const style: Record<string, string> = {
    left: `${cx}%`,
    ...(below ? { top: `${a.y * 100 + 17}%` } : { bottom: `${(1 - a.y) * 100 + 3}%` }),
    '--tail': `${Math.min(90, Math.max(10, 50 + (a.x * 100 - cx) * 2))}%`,
  };
  const speaker = d && DIALOGUES[d.id].speaker;
  const who = speaker === 'jugnu' ? companion : speaker;
  // The companion greets the player by name, and calls them by name when a new conversation starts.
  let line = d ? t(`dlg.${d.id}.${d.line + 1}`) : '';
  if (d?.id === 'hubIntro' && d.line === 0) line = `${name ? t('greet.named').replace('{name}', name) : t('greet')} ${t(`intro.${companion}`)}`;
  else if (speaker === 'jugnu' && d?.line === 0 && name) line = `${name}! ${line}`;
  // Heard as well as read: the speaker's call first, then the line aloud.
  useEffect(() => {
    if (d && who) talk(who, line, locale, d.line === 0);
    return hush;
  }, [d?.id, d?.line, locale]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <AnimatePresence>
      {d && (
        <motion.div className={below ? 'panel dialogue below' : 'panel dialogue'} style={style} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          <div className={`speaker ${speaker}`}>{t(`name.${who}`)}</div>
          <p className="line" aria-live="polite">
            {line}
          </p>
          <button className="btn primary" onClick={nextLine}>
            {t('ui.next')} <kbd>E</kbd>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
