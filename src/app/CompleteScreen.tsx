import { motion } from 'framer-motion';
import { useT } from '../content/i18n';
import { playAgain, returnHub, useStore } from '../state/store';
import { BadgeArt, WellArt } from './art';
import { LangSwitch } from './LangSwitch';

export function CompleteScreen() {
  const t = useT();
  const rewards = useStore((s) => s.rewards);
  const lore = useStore((s) => s.loreFound);
  return (
    <section className="screen complete">
      <div className="complete-inner">
        <h1>{t('done.title')}</h1>
        <p>{t('done.earned')}</p>
        <div className="rewards">
          {rewards.badge && (
            <motion.figure initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
              <BadgeArt />
              <figcaption>{t('done.badge')}</figcaption>
            </motion.figure>
          )}
          {rewards.collectible && (
            <motion.figure initial={{ scale: 0, rotate: 20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.15 }}>
              <WellArt />
              <figcaption>{t('done.collectible')}</figcaption>
            </motion.figure>
          )}
        </div>

        <div className="panel recap">
          <p className="label dark">{t('ui.sourceLabel')}</p>
          <ol>
            {[1, 2, 3, 4, 5].map((n) => (
              <li key={n}>{t(`recap.${n}`)}</li>
            ))}
          </ol>
          <p className="prompt">{t('reflect.prompt')}</p>
          <p className="label dark">{t('reflect.note')}</p>
        </div>

        {lore.length > 0 && (
          <div className="panel recap">
            <strong>{t('ui.lore')}</strong>
            <p className="label dark">{t('ui.loreLabel')}</p>
            {lore.map((id) => (
              <details key={id}>
                <summary>{t(`lore.${id}.title`)}</summary>
                <p>{t(`lore.${id}.body`)}</p>
              </details>
            ))}
          </div>
        )}

        <div className="row">
          <button className="btn primary big" onClick={returnHub}>
            {t('ui.returnHub')}
          </button>
          <button className="btn big" onClick={playAgain}>
            {t('ui.playAgain')}
          </button>
        </div>
        <LangSwitch />
      </div>
    </section>
  );
}
