import { useEffect } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CompleteScreen } from './app/CompleteScreen';
import { DialogueBox } from './app/DialogueBox';
import { GameCanvas } from './app/GameCanvas';
import { Hud } from './app/Hud';
import { LoreCard } from './app/LoreCard';
import { PuzzleBar } from './app/PuzzleBar';
import { ResolutionPanels } from './app/ResolutionPanels';
import { Joystick } from './app/TouchControls';
import { Setup } from './app/Setup';
import { Welcome } from './app/Welcome';
import { useT } from './content/i18n';
import { attachKeyboard } from './game/input';
import { store, useStore } from './state/store';

function Toast() {
  const t = useT();
  const toast = useStore((s) => s.toast);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => store.set({ toast: null }), 4200);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <div className="toast-slot" role="status" aria-live="polite">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div key={toast.n} className="toast" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {t(toast.key)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const t = useT();
  const screen = useStore((s) => s.screen);
  const locale = useStore((s) => s.locale);
  useEffect(() => attachKeyboard(), []);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = t('ui.title');
  });
  const inGame = screen === 'hub' || screen === 'forest';
  return (
    <MotionConfig reducedMotion="user">
      <main className="stage">
        {inGame && <GameCanvas />}
        {inGame && <Hud />}
        {inGame && <Joystick />}
        {screen === 'welcome' && <Welcome />}
        {screen === 'setup' && <Setup />}
        {screen === 'resolution' && <ResolutionPanels />}
        {screen === 'complete' && <CompleteScreen />}
        {inGame && <PuzzleBar />}
        {inGame && <DialogueBox />}
        {inGame && <Toast />}
        <LoreCard />
        <div className="rotate">
          <span className="rotate-icon" aria-hidden="true" />
          {t('ui.rotate')}
        </div>
      </main>
    </MotionConfig>
  );
}
