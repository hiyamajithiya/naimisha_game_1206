import { useEffect, useRef } from 'react';
import { createGame } from '../game/createGame';
import { useStore } from '../state/store';

/** Owns the Phaser game. One instance per (screen, run); the cleanup destroys it, which also covers StrictMode's double mount. */
export function GameCanvas() {
  const screen = useStore((s) => s.screen);
  const runId = useStore((s) => s.runId);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const game = createGame(ref.current!, screen === 'hub' ? 'hub' : 'forest');
    return () => game.destroy(true);
  }, [screen, runId]);
  return <div ref={ref} className="canvas" />;
}
