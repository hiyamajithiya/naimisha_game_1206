import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LORE_IDS } from '../content/dialogues';
import { useT } from '../content/i18n';
import { isMuted, setMuted } from '../game/audio';
import { input } from '../game/input';
import { hint, openLore, restartAll, useStore } from '../state/store';
import { GearIcon, LampIcon, SoundIcon } from './art';
import { FullscreenButton } from './Fullscreen';
import { LangSwitch } from './LangSwitch';

/** Mute toggle for effects, ambience and read-aloud. */
export function SoundButton() {
  const t = useT();
  const [mute, setMute] = useState(isMuted);
  return (
    <button
      className="btn icon"
      aria-label={t('ui.sound')}
      aria-pressed={!mute}
      onClick={() => {
        setMuted(!mute);
        setMute(!mute);
      }}
    >
      <SoundIcon off={mute} />
    </button>
  );
}

export function Hud() {
  const t = useT();
  const s = useStore((st) => st);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const busy = !!s.dialogue || s.puzzle.open || !!s.loreOpen;
  const objective = s.screen === 'hub' ? 'obj.hub' : s.quest === 'COMPLETE' ? 'obj.complete' : `obj.${s.quest.toLowerCase()}`;
  const closeMenu = () => {
    setMenu(false);
    setConfirm(false);
  };

  return (
    <div className="hud">
      <div className="objective">
        <span className="objective-dot" aria-hidden="true" />
        {t(objective)}
      </div>

      {s.screen === 'hub' && <div className="portal-cap">{t('ui.portalForest')}</div>}

      <div className="top-right">
        <AnimatePresence>
          {s.loreNew && !busy && (
            <motion.button className="btn lamp" onClick={() => openLore(s.loreNew!)} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
              <LampIcon />
              {t('ui.lore')}
            </motion.button>
          )}
        </AnimatePresence>
        <span className="lamp-count" title={t('ui.lore')}>
          <LampIcon /> {s.loreFound.length}/{LORE_IDS.length}
        </span>
        <SoundButton />
        <FullscreenButton />
        <button className="btn icon" aria-label={t('ui.settings')} aria-expanded={menu} onClick={() => (menu ? closeMenu() : setMenu(true))}>
          <GearIcon />
        </button>
      </div>

      {menu && (
        <div className="panel menu">
          <strong>{t('ui.language')}</strong>
          <LangSwitch />
          {confirm ? (
            <>
              <p>{t('ui.restartConfirm')}</p>
              <div className="row">
                <button
                  className="btn danger"
                  onClick={() => {
                    closeMenu();
                    restartAll();
                  }}
                >
                  {t('ui.yes')}
                </button>
                <button className="btn" onClick={() => setConfirm(false)}>
                  {t('ui.no')}
                </button>
              </div>
            </>
          ) : (
            <button className="btn danger" onClick={() => setConfirm(true)}>
              {t('ui.restart')}
            </button>
          )}
          <button className="btn ghost" onClick={closeMenu}>
            {t('ui.close')}
          </button>
        </div>
      )}

      {!busy && (
        <div className="actions">
          <button className="btn" onClick={hint}>
            {t('ui.hint')}
          </button>
          <button className="btn" onClick={() => (input.lightPressed = true)}>
            {t('ui.light')} <kbd>L</kbd>
          </button>
          {s.canInteract && (
            <button className="btn primary" onClick={() => (input.interactPressed = true)}>
              {t('ui.interact')} <kbd>E</kbd>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
