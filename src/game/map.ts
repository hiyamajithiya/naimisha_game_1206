export const VIEW = { w: 960, h: 540 };
export const WORLD = { w: 1600, h: 1000 };

export const SPAWN = { x: 180, y: 820 };
export const GATHERING = { x: 700, y: 600 };
export const DEER = { x: 560, y: 480 };
export const MONKEY = { x: 860, y: 470 };
export const POND = { x: 1200, y: 780, rx: 210, ry: 110, zone: 260 };
export const POND_EDGE = { x: 1200, y: 640 };
export const STONES_X = [1040, 1120, 1200, 1280, 1360];
export const STONE_Y = 690;
export const WELL = { x: 1380, y: 260 };
export const BANYAN = { x: 1470, y: 215 };
export const RABBIT_AT_WELL = { x: 1290, y: 300 };
export const INTERACT_RADIUS = 90;

export const HUB = { spawn: { x: 200, y: 380 }, portal: { x: 760, y: 345 } };

export const PATHS: [{ x: number; y: number }, { x: number; y: number }][] = [
  [SPAWN, GATHERING],
  [GATHERING, DEER],
  [GATHERING, MONKEY],
  [GATHERING, POND_EDGE],
  [POND_EDGE, RABBIT_AT_WELL],
  [RABBIT_AT_WELL, WELL],
];

/** Small deterministic PRNG so the forest looks the same on every run. */
export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const inPond = (x: number, y: number, pad = 0) =>
  ((x - POND.x) / (POND.rx + pad)) ** 2 + ((y - POND.y) / (POND.ry + pad)) ** 2 < 1;

function distToSeg(px: number, py: number, a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const u = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - (a.x + u * dx), py - (a.y + u * dy));
}

export interface Obstacle { x: number; y: number; kind: 'tree' | 'rock'; r: number }

/** Trees and rocks, kept clear of landmarks, the pond and the straight paths between quest steps. */
export const OBSTACLES: Obstacle[] = (() => {
  const r = rng(11);
  const keepClear = [SPAWN, GATHERING, DEER, MONKEY, POND_EDGE, WELL, BANYAN, RABBIT_AT_WELL];
  const out: Obstacle[] = [];
  for (let guard = 0; out.length < 34 && guard < 4000; guard++) {
    const x = 50 + r() * (WORLD.w - 100), y = 130 + r() * (WORLD.h - 170);
    const kind = r() < 0.75 ? 'tree' : 'rock';
    if (keepClear.some((l) => Math.hypot(x - l.x, y - l.y) < 140)) continue;
    if (PATHS.some(([a, b]) => distToSeg(x, y, a, b) < 95)) continue;
    if (inPond(x, y, 90)) continue;
    if (out.some((o) => Math.hypot(x - o.x, y - o.y) < 95)) continue;
    out.push({ x, y, kind, r: kind === 'tree' ? 20 : 24 });
  }
  return out;
})();
