import { useEffect, useRef } from 'react';
import { voice } from '../game/audio';
import { paintSprite, spriteSize } from '../game/sprites';

const W = 960, H = 540, SS = 2;
type C = CanvasRenderingContext2D;

function backdrop(c: C) {
  const sky = c.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#070f2a');
  sky.addColorStop(0.6, '#123a52');
  sky.addColorStop(1, '#2a6a5c');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = `rgba(255,243,214,${0.3 + ((i * 37) % 70) / 100})`;
    c.beginPath();
    c.arc((i * 211) % W, (i * 97) % 260, 0.6 + (i % 3) * 0.5, 0, 7);
    c.fill();
  }
  const halo = c.createRadialGradient(780, 90, 20, 780, 90, 150);
  halo.addColorStop(0, 'rgba(255,243,214,.4)');
  halo.addColorStop(1, 'rgba(255,243,214,0)');
  c.fillStyle = halo;
  c.fillRect(600, -80, 360, 360);
  c.fillStyle = '#fbf3da';
  c.beginPath();
  c.arc(780, 90, 34, 0, 7);
  c.fill();
  c.fillStyle = '#0f3a30';
  c.beginPath();
  c.moveTo(0, H);
  for (let x = 0; x <= W; x += 10) c.lineTo(x, 300 + Math.sin(x * 0.013) * 22 + Math.sin(x * 0.05) * 6);
  c.lineTo(W, H);
  c.fill();
  const ground = c.createLinearGradient(0, 330, 0, H);
  ground.addColorStop(0, '#2c6d4f');
  ground.addColorStop(1, '#143c2c');
  c.fillStyle = ground;
  c.beginPath();
  c.ellipse(W / 2, 640, 900, 310, 0, 0, 7);
  c.fill();
  paintSprite(c, 'banyan', 800, 410, 0.8);
  paintSprite(c, 'well', 610, 440, 1.15);
}

/** Painted once, then stamped every frame: the painters are too heavy to run 60 times a second. */
const cache = new Map<string, HTMLCanvasElement>();
function baked(key: string, w: number, h: number, draw: (c: C) => void) {
  let cv = cache.get(key);
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = w * SS;
    cv.height = h * SS;
    const c = cv.getContext('2d')!;
    c.scale(SS, SS);
    draw(c);
    cache.set(key, cv);
  }
  return cv;
}

type Pose = { flip?: boolean; alpha?: number; hop?: number; squash?: number; tilt?: number; shadow?: number };

/** Stamps a character standing at (x, y): hop lifts it off its shadow, squash stretches it from the feet. */
function actor(c: C, key: string, x: number, y: number, s: number, { flip = false, alpha = 1, hop = 0, squash = 0, tilt = 0, shadow = 0 }: Pose = {}) {
  const z = spriteSize(key);
  if (shadow) {
    const sh = spriteSize('shadow');
    c.globalAlpha = alpha * Math.max(0.35, 1 - hop / 90);
    c.drawImage(baked('shadow', sh.w, sh.h, (k) => paintSprite(k, 'shadow', sh.w / 2, sh.fy)), x - (sh.w / 2) * shadow, y + 2 - sh.fy * shadow, sh.w * shadow, sh.h * shadow);
  }
  c.save();
  c.globalAlpha = alpha;
  c.translate(x, y - hop);
  c.rotate(tilt);
  c.scale((flip ? -s : s) * (1 - squash), s * (1 + squash));
  c.drawImage(baked(key, z.w, z.h, (k) => paintSprite(k, key, z.w / 2, z.fy)), -z.w / 2, -z.fy, z.w, z.h);
  c.restore();
  c.globalAlpha = 1;
}

/** What the lion sees in the well: his own face in the water. Shown as a round inset, calm and non-graphic. */
function reflectionInset(c: C, t: number) {
  const pop = Math.min(1, t / 0.5), k = 1 - (1 - pop) ** 3;
  c.save();
  c.translate(250, 190);
  c.scale(k, k);
  c.translate(-250, -190);
  c.beginPath();
  c.arc(250, 190, 120, 0, 7);
  c.clip();
  const water = c.createRadialGradient(250, 190, 10, 250, 190, 120);
  water.addColorStop(0, '#2b8496');
  water.addColorStop(1, '#06222e');
  c.fillStyle = water;
  c.fillRect(120, 60, 260, 260);
  // the face wobbles with the water
  actor(c, 'lion', 236 + Math.sin(t * 2.2) * 4, 400, 2.3, { alpha: 0.85, squash: Math.sin(t * 3) * 0.02 });
  c.fillStyle = 'rgba(30,120,150,.38)';
  c.fillRect(120, 60, 260, 260);
  c.strokeStyle = 'rgba(220,245,250,.5)';
  c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const r = 30 + ((t * 28 + i * 34) % 100);
    c.globalAlpha = 1 - r / 135;
    c.beginPath();
    c.ellipse(250, 200, r, r * 0.42, 0, 0, 7);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
  c.beginPath();
  c.arc(250, 190, 120 * k, 0, 7);
  c.lineWidth = 6;
  c.strokeStyle = '#f5cf72';
  c.stroke();
}

const ease = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};
const hop = (t: number, speed: number, height: number) => Math.abs(Math.sin(t * speed)) * height;

/** One moving scene per story panel. `t` is seconds since the panel opened; `roar` is seconds since the last roar. */
function paint(c: C, panel: number, t: number, roar: number) {
  // Slow push-in on every shot, and the whole frame shakes when the lion roars.
  const zoom = 1.02 + ease(t / 7) * 0.07, amp = Math.max(0, 1 - roar / 0.9) * 9;
  const fx = panel === 4 ? 300 : panel < 2 ? 330 : 560;
  // The scene sits higher than the canvas so the characters stand clear of the caption panel.
  c.fillStyle = '#143c2c';
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(fx + (Math.random() - 0.5) * amp, 336 + (Math.random() - 0.5) * amp);
  c.scale(zoom, zoom);
  c.translate(-fx, -400);
  c.drawImage(baked('backdrop', W, H, backdrop), 0, 0, W, H);

  const breathe = Math.sin(t * 2.2) * 0.02, roaring = Math.max(0, 1 - roar / 0.9);
  if (panel === 0) {
    // The lion strides in and roars; Rabbit trembles.
    const lx = -160 + ease(t / 1.4) * 410, walking = t < 1.4;
    actor(c, 'lion', lx, 450, 1.7, { hop: walking ? hop(t, 9, 8) : roaring * 14, squash: breathe + roaring * 0.06, tilt: -roaring * 0.08, shadow: 2 });
    actor(c, 'rabbit', 470 + Math.sin(t * 38) * (1.5 + roaring * 3), 460, 0.95, { flip: true, shadow: 0.7 });
  } else if (panel === 1) {
    // Rabbit hops up to the lion, small but steady.
    const rx = 640 - ease(t / 2) * 220;
    actor(c, 'lion', 250, 450, 1.7, { squash: breathe, tilt: Math.sin(t * 1.3) * 0.02, hop: roaring * 14, shadow: 2 });
    actor(c, 'rabbit', rx, 460, 0.95, { flip: true, hop: t < 2 ? hop(t, 8, 22) : 0, shadow: 0.7 });
  } else if (panel === 2) {
    // Rabbit leads; the lion follows him to the well.
    const k = ease(t / 3.2), going = t < 3.2;
    actor(c, 'lion', 120 + k * 260, 460, 1.55, { hop: going ? hop(t, 8, 7) : roaring * 14, squash: breathe, tilt: going ? Math.sin(t * 8) * 0.025 : 0, shadow: 1.9 });
    actor(c, 'rabbit', 470 + k * 260, 468, 0.95, { hop: going ? hop(t, 9, 20) : 0, shadow: 0.7 });
  } else if (panel === 3) {
    // He glares at the water, roars, and leaps at the "rival". He simply vanishes into the well: no harm is shown.
    const j = ease((t - 3.4) / 1.1), gone = j >= 1;
    const lx = 490 + j * 120, ly = 460 - j * 62, arc = Math.sin(j * Math.PI) * 130;
    if (!gone) actor(c, 'lion', lx, ly, 1.55 - j * 1.1, { hop: arc + roaring * 10, squash: breathe + roaring * 0.05, tilt: j * 0.5, alpha: 1 - ease((j - 0.75) / 0.25), shadow: 1.9 * (1 - j) });
    else {
      // rings of water rise from the well
      const s = t - 4.5;
      c.strokeStyle = '#cfeef5';
      c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const r = ((s * 50 + i * 26) % 80) + 6;
        c.globalAlpha = Math.max(0, 1 - r / 86) * Math.max(0, 1 - s / 3);
        c.beginPath();
        c.ellipse(610, 392 - r * 0.25, r, r * 0.3, 0, 0, 7);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    actor(c, 'rabbit', 760, 468, 0.95, { flip: true, hop: gone ? hop(t, 7, 16) : 0, shadow: 0.7 });
    if (!gone) reflectionInset(c, t);
  } else {
    // The forest celebrates.
    c.fillStyle = 'rgba(255,243,214,.85)';
    c.beginPath();
    c.ellipse(610, 383, 12, 4, 0, 0, 7);
    c.fill();
    actor(c, 'monkey', 170, 484, 1.15, { hop: hop(t + 0.3, 6, 34), tilt: Math.sin(t * 6) * 0.08, shadow: 1 });
    actor(c, 'deer', 300, 468, 1.3, { hop: hop(t, 4.5, 16), shadow: 1.4 });
    actor(c, 'rabbit', 440, 478, 1, { hop: hop(t + 0.6, 7, 28), flip: Math.sin(t * 1.5) > 0, shadow: 0.7 });
    const dot = spriteSize('dot');
    for (let i = 0; i < 22; i++) {
      const y = 480 - ((t * (22 + (i % 5) * 9) + i * 61) % 380), s = 0.5 + (i % 3) * 0.25;
      c.globalAlpha = 0.5 + Math.sin(t * 3 + i) * 0.4;
      c.drawImage(baked('dot', dot.w, dot.h, (k) => paintSprite(k, 'dot', dot.w / 2, dot.fy)), 60 + ((i * 173) % 840) + Math.sin(t + i) * 14, y, dot.w * s, dot.h * s);
    }
    c.globalAlpha = 1;
  }
  c.restore();

  const vig = c.createRadialGradient(W / 2, H / 2, 240, W / 2, H / 2, 620);
  vig.addColorStop(0, 'rgba(2,8,12,0)');
  vig.addColorStop(1, 'rgba(2,8,12,.7)');
  c.fillStyle = vig;
  c.fillRect(0, 0, W, H);
  // letterbox bars slide in
  const bar = ease(t / 0.6) * 34;
  c.fillStyle = '#050b09';
  c.fillRect(0, 0, W, bar);
  c.fillRect(0, H - bar, W, bar);
}

/** When the lion roars by himself in each panel (seconds after it opens). */
const ROAR_AT: (number | null)[] = [1.4, null, null, 2.2, null];

export function StoryCanvas({ panel }: { panel: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const roarAt = useRef(-99);
  useEffect(() => {
    const c = ref.current!.getContext('2d')!;
    const start = performance.now();
    let raf = 0, auto = ROAR_AT[panel];
    roarAt.current = -99;
    const frame = (now: number) => {
      const t = (now - start) / 1000;
      if (auto != null && t >= auto) {
        auto = null;
        roarAt.current = t;
        voice('lion');
      }
      c.setTransform(SS, 0, 0, SS, 0, 0);
      paint(c, panel, t, t - roarAt.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // Tap the picture: the lion roars again (or the animals cheer on the last panel).
    const el = ref.current!;
    const tap = () => {
      roarAt.current = (performance.now() - start) / 1000;
      voice(panel === 4 ? 'monkey' : panel === 3 && roarAt.current > 4.5 ? 'rabbit' : 'lion');
    };
    el.addEventListener('pointerdown', tap);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', tap);
    };
  }, [panel]);
  return <canvas ref={ref} className="night" width={W * SS} height={H * SS} />;
}
