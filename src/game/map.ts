export const VIEW = { w: 960, h: 540 };
export const WORLD = { w: 2400, h: 1500 };

export const SPAWN = { x: 200, y: 1300 };
export const GATHERING = { x: 900, y: 960 };
export const DEER = { x: 430, y: 470 };
export const MONKEY = { x: 1560, y: 430 };
export const BIG_TREE = { x: 1575, y: 395 };
export const LION = { x: 1160, y: 250 };
export const POND = { x: 1850, y: 1170, rx: 210, ry: 110, zone: 260 };
export const POND_EDGE = { x: 1850, y: 1030 };
export const STONES_X = [-160, -80, 0, 80, 160].map((d) => POND.x + d);
export const STONE_Y = POND.y - 90;
export const WELL = { x: 2110, y: 340 };
export const BANYAN = { x: 2205, y: 325 };
export const RABBIT_AT_WELL = { x: 2020, y: 380 };
export const INTERACT_RADIUS = 90;
/** Unlit clay lamps hidden off the paths. Jugnu's Light wakes them; each one holds a Story Lamp card. */
export const LAMPS = [
  { id: 'panchatantra', x: 560, y: 1390 },
  { id: 'hare', x: 1240, y: 700 },
  { id: 'pond', x: 2210, y: 1300 },
  { id: 'banyan', x: 2320, y: 430 },
];
export const LAMP_RADIUS = 200;

export const HUB = { spawn: { x: 200, y: 380 }, portal: { x: 760, y: 345 } };

type P = { x: number; y: number };
const toward = (a: P, b: P, u: number): P => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
export const PATHS: [P, P][] = [
  [SPAWN, GATHERING],
  [GATHERING, POND_EDGE],
  [POND_EDGE, RABBIT_AT_WELL],
  [RABBIT_AT_WELL, WELL],
];
/** Faint trail stubs: they point toward Deer and Monkey but stop early, so the player has to search. */
export const TRAILS: [P, P][] = [
  [GATHERING, toward(GATHERING, DEER, 0.34)],
  [GATHERING, toward(GATHERING, MONKEY, 0.34)],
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
  const keepClear = [SPAWN, GATHERING, DEER, MONKEY, BIG_TREE, LION, POND_EDGE, WELL, BANYAN, RABBIT_AT_WELL, ...LAMPS];
  const out: Obstacle[] = [];
  for (let guard = 0; out.length < 70 && guard < 9000; guard++) {
    const x = 50 + r() * (WORLD.w - 100), y = 130 + r() * (WORLD.h - 170);
    const kind = r() < 0.75 ? 'tree' : 'rock';
    if (keepClear.some((l) => Math.hypot(x - l.x, y - l.y) < 140)) continue;
    if ([...PATHS, ...TRAILS].some(([a, b]) => distToSeg(x, y, a, b) < 95)) continue;
    if (inPond(x, y, 90)) continue;
    // tall canopies must not hide a landmark or the pond from the camera
    if (keepClear.some((l) => Math.abs(x - l.x) < 120 && y > l.y && y - l.y < 260)) continue;
    if (Math.abs(x - POND.x) < 320 && y > POND.y - 60) continue;
    if (out.some((o) => Math.hypot(x - o.x, y - o.y) < 135)) continue;
    out.push({ x, y, kind, r: kind === 'tree' ? 20 : 24 });
  }
  return out;
})();
