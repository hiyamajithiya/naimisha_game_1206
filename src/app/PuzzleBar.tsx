import { useT } from '../content/i18n';
import { REFLECTION_CONFIG } from '../game/puzzles/reflection';
import { closePuzzle, confirmPuzzle, hint, selectStone, shineLight, useStore } from '../state/store';

export function PuzzleBar() {
  const t = useT();
  const pz = useStore((s) => s.puzzle);
  const blocked = useStore((s) => !!s.dialogue || !!s.loreOpen);
  if (!pz.open || blocked) return null;
  return (
    <div className="panel puzzle">
      <p>{t('puzzle.instruction')}</p>
      <div className="row">
        <button className="btn icon" aria-label="←" onClick={() => selectStone(pz.selectedStone - 1)}>
          ◀
        </button>
        <span className="stone-no" aria-live="polite">
          {pz.selectedStone + 1} / {REFLECTION_CONFIG.stones}
        </span>
        <button className="btn icon" aria-label="→" onClick={() => selectStone(pz.selectedStone + 1)}>
          ▶
        </button>
        <button className="btn" onClick={() => shineLight(true)}>
          {t('ui.light')} <kbd>L</kbd>
        </button>
        <button className="btn primary" onClick={confirmPuzzle}>
          {t('ui.confirm')} <kbd>E</kbd>
        </button>
        <button className="btn" onClick={hint}>
          {t('ui.hint')}
        </button>
        <button className="btn ghost" onClick={closePuzzle}>
          {t('ui.close')}
        </button>
      </div>
    </div>
  );
}
