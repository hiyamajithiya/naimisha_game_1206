import { motion } from 'framer-motion';
import { useT } from '../content/i18n';
import { voice } from '../game/audio';
import { store } from '../state/store';
import { NaimishaLogo } from './NaimishaLogo';
import { FullscreenButton } from './Fullscreen';
import { LangSwitch } from './LangSwitch';

export function Welcome() {
  const t = useT();
  return (
    <section className="screen welcome">
      <FullscreenButton className="btn icon corner" />
      {[...Array(9)].map((_, i) => (
        <span key={i} className="firefly" style={{ left: `${8 + i * 11}%`, top: `${15 + ((i * 37) % 60)}%`, animationDelay: `${-i * 0.9}s` }} aria-hidden="true" />
      ))}
      <motion.div className="welcome-inner" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <NaimishaLogo name={t('ui.title')} tagline={t('ui.tagline').replace(/[.।]$/, '')} onJugnuTap={() => voice('jugnu')} />
        <p className="blurb">{t('lore.naimisha.body')}</p>
        <button className="btn big" onClick={() => store.set({ screen: 'setup' })} autoFocus>
          {t('ui.start')}
        </button>
        <LangSwitch />
        <p className="label">{t('ui.adaptedLabel')}</p>
      </motion.div>
    </section>
  );
}
