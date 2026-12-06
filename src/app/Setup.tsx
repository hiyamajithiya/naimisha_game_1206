import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TABLES, useT } from '../content/i18n';
import { paintSprite, spriteSize } from '../game/sprites';
import { startGame, store, useStore } from '../state/store';
import type { Avatar, CompanionId } from '../state/types';

const AVATARS: [Avatar, string][] = [['boy', 'player'], ['girl', 'girl']];
const COMPANIONS: CompanionId[] = ['jugnu', 'unicorn', 'pony', 'elephant'];

/** Small preview drawn with the same painter the game uses, so the choice matches what appears in the forest. */
function Preview({ sprite, size }: { sprite: string; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    const s = spriteSize(sprite), k = (size * 2) / Math.max(s.w, s.h);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, size * 2, size * 2);
    paintSprite(c, sprite, size, size + (s.fy - s.h / 2) * k, k);
  }, [sprite, size]);
  return <canvas ref={ref} width={size * 2} height={size * 2} style={{ width: size, height: size }} aria-hidden="true" />;
}

export function Setup() {
  const t = useT();
  const { avatar, companion, playerName, locale } = useStore((s) => s);
  return (
    <section className="screen welcome setup">
      <motion.div className="setup-inner" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <fieldset>
          <legend>{t('setup.title')}</legend>
          <div className="choices">
            {AVATARS.map(([id, sprite]) => (
              <button key={id} className="choice" aria-pressed={avatar === id} onClick={() => store.set({ avatar: id })}>
                <Preview sprite={sprite} size={84} />
                {t(`setup.${id}`)}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t('setup.companion')}</legend>
          <div className="choices">
            {COMPANIONS.map((id) => (
              <button key={id} className="choice" aria-pressed={companion === id} onClick={() => store.set({ companion: id })}>
                <Preview sprite={id} size={84} />
                {TABLES[locale][`name.${id}`]}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="name-field">
          <span>{t('setup.name')}</span>
          <input
            type="text"
            value={playerName}
            maxLength={14}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(e) => store.set({ playerName: e.target.value.replace(/[<>{}]/g, '').trimStart() })}
          />
          <small>{t('setup.nameNote')}</small>
        </label>

        <button
          className="btn big"
          onClick={() => {
            store.set({ playerName: playerName.trim() });
            startGame();
          }}
        >
          {t('ui.start')}
        </button>
      </motion.div>
    </section>
  );
}
