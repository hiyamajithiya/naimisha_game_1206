import { Suspense, lazy, useEffect, useRef } from 'react';
import { createGame } from '../game/createGame';
import { useStore } from '../state/store';

// Opt-in 3D forest (?3d in the URL). Lazy, so the 2D bundle does not carry three.js.
const Forest3D = lazy(() => import('../game3d/Forest3D'));
const want3d = new URLSearchParams(location.search).has('3d');

/** Owns the Phaser game. One instance per (screen, run); the cleanup destroys it, which also covers StrictMode's double mount. */
export function GameCanvas() {
  const screen = useStore((s) => s.screen);
  const runId = useStore((s) => s.runId);
  const ref = useRef<HTMLDivElement>(null);
  const three = want3d && screen === 'forest';
  useEffect(() => {
    if (three) return;
    const game = createGame(ref.current!, screen === 'hub' ? 'hub' : 'forest');
    return () => game.destroy(true);
  }, [screen, runId, three]);
  if (three) return <Suspense fallback={<div className="canvas" />}><Forest3D key={runId} /></Suspense>;
  return <div ref={ref} className="canvas" />;
}
